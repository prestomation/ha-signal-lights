/**
 * Playwright global setup: the users and the sign-in of the browser tests.
 *
 * 1. Complete onboarding as Alex (user `test`, an admin), or sign in when an earlier
 *    run did it.
 * 2. Add Sam, a user who is not an admin.
 * 3. Wait until Signal Lights answers its websocket command, then write a storage state
 *    for Alex (`.auth/state.json`, the default) and for Sam (`.auth/sam.json`), and the
 *    refresh tokens for the helpers (`.auth/token.json`).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { haWs, HA_URL } from './ha-ws';

const CLIENT_ID = `${HA_URL}/`;
const AUTH_DIR = resolve(__dirname, '.auth');
export const ADMIN = { username: 'test', password: 'testtest1', name: 'Alex' };
export const USER = { username: 'sam', password: 'samsam123', name: 'Sam' };

interface Tokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

async function waitForHA(timeoutMs = 180_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${HA_URL}/api/`);
      if (r.status === 200 || r.status === 401) return;
    } catch {
      // Not up yet.
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Home Assistant did not answer within ${timeoutMs} ms at ${HA_URL}`);
}

async function exchange(code: string): Promise<Tokens> {
  const r = await fetch(`${HA_URL}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: CLIENT_ID }),
  });
  if (!r.ok) throw new Error(`token exchange failed: ${r.status} ${await r.text()}`);
  return (await r.json()) as Tokens;
}

/** Sign in with the login flow of Home Assistant. */
export async function login(username: string, password: string): Promise<Tokens> {
  const flow = await (
    await fetch(`${HA_URL}/auth/login_flow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: CLIENT_ID, handler: ['homeassistant', null], redirect_uri: CLIENT_ID }),
    })
  ).json();
  const step = await (
    await fetch(`${HA_URL}/auth/login_flow/${flow.flow_id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: CLIENT_ID, username, password }),
    })
  ).json();
  if (step.type !== 'create_entry') throw new Error(`login of ${username} failed: ${JSON.stringify(step)}`);
  return exchange(step.result);
}

async function onboardAdmin(): Promise<Tokens> {
  const r = await fetch(`${HA_URL}/api/onboarding/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, name: ADMIN.name, username: ADMIN.username, password: ADMIN.password, language: 'en' }),
  });
  if (!r.ok) return login(ADMIN.username, ADMIN.password);
  const tokens = await exchange((await r.json()).auth_code);
  const auth = { Authorization: `Bearer ${tokens.access_token}`, 'Content-Type': 'application/json' };
  for (const step of ['core_config', 'analytics', 'integration']) {
    await fetch(`${HA_URL}/api/onboarding/${step}`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify(step === 'integration' ? { client_id: CLIENT_ID, redirect_uri: CLIENT_ID } : {}),
    });
  }
  return tokens;
}

/** Add Sam, a user who is not an admin, if he is not there. */
async function ensureUser(token: string): Promise<void> {
  const ws = await haWs(token);
  try {
    const users = await ws.call<Array<{ name: string }>>({ type: 'config/auth/list' });
    if (users.some((u) => u.name === USER.name)) return;
    const created = await ws.call<{ user: { id: string } }>({
      type: 'config/auth/create',
      name: USER.name,
      group_ids: ['system-users'],
      local_only: false,
    });
    await ws.call({
      type: 'config/auth_provider/homeassistant/create',
      user_id: created.user.id,
      username: USER.username,
      password: USER.password,
    });
  } finally {
    ws.close();
  }
}

/** Wait until the websocket command answers, so the first spec does not meet a loading card. */
async function waitForSignalLights(token: string, timeoutMs = 120_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let last = '';
  while (Date.now() < deadline) {
    const ws = await haWs(token);
    try {
      const entries = await ws.call<unknown[]>({ type: 'signal_lights/config' });
      if (entries.length > 0) return;
      last = 'no entry loaded';
    } catch (err) {
      last = String((err as Error).message ?? err);
    } finally {
      ws.close();
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Signal Lights did not load: ${last}`);
}

/**
 * Wait until Home Assistant has finished to start. Event signals wait for that point
 * (they do not fire while Home Assistant starts), so a spec that runs sooner can miss one.
 */
async function waitForRunning(token: string, timeoutMs = 120_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let last = '';
  while (Date.now() < deadline) {
    const ws = await haWs(token);
    try {
      const config = await ws.call<{ state: string }>({ type: 'get_config' });
      if (config.state === 'RUNNING') return;
      last = config.state;
    } finally {
      ws.close();
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Home Assistant is not running: ${last}`);
}

function storageState(tokens: Tokens): object {
  const hassTokens = {
    access_token: tokens.access_token,
    token_type: 'Bearer',
    refresh_token: tokens.refresh_token,
    expires_in: tokens.expires_in,
    hassUrl: HA_URL,
    clientId: CLIENT_ID,
    expires: Date.now() + tokens.expires_in * 1000,
  };
  return {
    cookies: [],
    origins: [
      {
        origin: HA_URL,
        localStorage: [
          { name: 'hassTokens', value: JSON.stringify(hassTokens) },
          { name: 'selectedLanguage', value: '"en"' },
        ],
      },
    ],
  };
}

export default async function globalSetup(): Promise<void> {
  await waitForHA();
  const admin = await onboardAdmin();
  await ensureUser(admin.access_token);
  await waitForSignalLights(admin.access_token);
  await waitForRunning(admin.access_token);
  const user = await login(USER.username, USER.password);
  mkdirSync(AUTH_DIR, { recursive: true });
  writeFileSync(resolve(AUTH_DIR, 'state.json'), JSON.stringify(storageState(admin), null, 2));
  writeFileSync(resolve(AUTH_DIR, 'sam.json'), JSON.stringify(storageState(user), null, 2));
  writeFileSync(resolve(AUTH_DIR, 'token.json'), JSON.stringify({ admin: admin.refresh_token, user: user.refresh_token }));
}
