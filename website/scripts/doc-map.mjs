// Shared mapping data + helpers describing how the canonical Markdown sources map
// onto the generated Docusaurus pages. Imported by both `sync-docs.mjs` (which
// renders the pages) and `changed-pages.mjs` (which maps a PR's changed files back
// to the pages they affect). Keep it side-effect free at import time so it can be
// imported anywhere, including unit tests. `guideFilesOnDisk()` reads the
// filesystem, but only when called.
import {readdirSync} from 'node:fs';
import {posix} from 'node:path';

// Ordered set of User Guide pages. Each entry names one authored file at
// `docs/guide/<group>/<slug>.md`; the array order sets the sidebar position.
// Every file under `docs/guide/` must have an entry here and every entry must have
// a file: `sync-docs.mjs` fails the build otherwise, so a new page cannot silently
// stay off the site and a listed page cannot silently vanish.
export const USER_SECTIONS = [
  {slug: 'overview', title: 'Overview', group: 'start'},
  {slug: 'installation', title: 'Installation', group: 'start'},
  {slug: 'lights', title: 'Lights', group: 'setup'},
  {slug: 'signals', title: 'Signals', group: 'setup'},
  {slug: 'triggers', title: 'Triggers', group: 'setup'},
  {slug: 'priority', title: 'Priority, cycling and dismiss', group: 'setup'},
  {slug: 'card', title: 'The card', group: 'views'},
  {slug: 'options-flow', title: 'Options flow', group: 'views'},
  {slug: 'notifications', title: 'Notifications', group: 'views'},
  {slug: 'services', title: 'Services and events', group: 'automation'},
  {slug: 'entities', title: 'Entities', group: 'automation'},
  {slug: 'settings', title: 'Setups and settings', group: 'reference'},
  {slug: 'upgrade', title: 'Upgrade', group: 'reference'},
];

// Sidebar categories for the User Guide, in order. Each USER_SECTIONS entry names
// one by `group`. Pages keep their `/docs/guide/<slug>` URL; the group only sets
// the directory and the sidebar category.
export const GUIDE_GROUPS = [
  {dir: 'start', label: 'Start'},
  {dir: 'setup', label: 'Set up'},
  {dir: 'views', label: 'Card and options'},
  {dir: 'automation', label: 'Automate'},
  {dir: 'reference', label: 'Reference'},
];

// Where a User Guide page is authored, relative to the repository root.
export function guideFile(spec) {
  return `docs/guide/${spec.group}/${spec.slug}.md`;
}

// The route a User Guide page is served at.
export function guideRoute(spec) {
  return `/docs/guide/${spec.slug}`;
}

/**
 * Every authored guide file, relative to `repoRoot`, in POSIX form and sorted.
 *
 * Hand-rolled rather than `readdir(…, {recursive: true})`, which needs Node 20.1,
 * or `Dirent.parentPath`, which needs Node 21.4 — `website/package.json` declares
 * `engines.node >= 18`. The generator and `tests/frontend/doc-anchors.test.js` both
 * call this, so the drift guard cannot pass in the test and fail in the build.
 */
export function guideFilesOnDisk(repoRoot, dir = 'docs/guide') {
  const files = [];
  for (const entry of readdirSync(posix.join(repoRoot, dir), {withFileTypes: true})) {
    const rel = posix.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...guideFilesOnDisk(repoRoot, rel));
    else if (entry.name.endsWith('.md')) files.push(rel);
  }
  return files.sort();
}

// Authored guide file -> the route its page is served at, so a relative link
// between two guide pages becomes an on-site link rather than a GitHub blob URL.
export const GUIDE_ROUTES = Object.fromEntries(
  USER_SECTIONS.map((spec) => [guideFile(spec), guideRoute(spec)]),
);

/**
 * Disagreements between `USER_SECTIONS` and the files on disk.
 *
 * `files` is every `docs/guide/**\/*.md` path, relative to the repository root.
 * Returns `{unlisted, missing}`: files with no entry, and entries with no file.
 * `sync-docs.mjs` fails the build on either, which is what stops a new page from
 * being written and never reaching the sidebar.
 */
export function guideFileDrift(files, userSections = USER_SECTIONS) {
  const listed = new Set(userSections.map(guideFile));
  const present = new Set(files);
  return {
    unlisted: files.filter((f) => !listed.has(f)),
    missing: userSections.map(guideFile).filter((f) => !present.has(f)),
  };
}

// Standalone canonical docs copied 1:1 into the Developer Guide. `out` is the
// generated filename under `website/developer/`; the served route drops `.md`.
export const DEV_DOCS = [
  {file: 'docs/design/architecture.md', out: 'architecture.md', title: 'Architecture', label: 'Architecture', pos: 1},
];

// Developer Guide pages with no canonical Markdown source. This site has none: the
// services page is written by hand in the User Guide. The list
// stays so `changed-pages.mjs` keeps one code path if a generated page is added.
export const GENERATED_DEV_PAGES = [];

// In-repo docs that have a home on this site, so a relative link between two
// canonical docs becomes an on-site link rather than a GitHub blob URL. Every
// DEV_DOCS entry needs a row here.
export const DOC_ROUTES = {
  'docs/design/architecture.md': '/developer/architecture',
};

/**
 * Remove what a source doc carries for the repository and not for the site: the
 * YAML front matter that `ci/docs.py` reads, then the leading H1, which the
 * generated frontmatter title replaces. Without this the source block would render
 * as a rule and a heading in the page body.
 */
export function stripSourceHead(raw) {
  return raw.replace(/^---\n[\s\S]*?\n---\n+/, '').replace(/^#\s+.+\n+/, '');
}
