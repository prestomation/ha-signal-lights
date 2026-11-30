/**
 * The helper that writes a screenshot for the guide.
 *
 * `docShot` is the only function that writes one. Each `*.capture.ts` calls it with a
 * static name, so `ci/check_images.py` can map each guide image in
 * `docs/image-manifest.json` to the capture that makes it.
 */
import { Locator, Page } from '@playwright/test';
import * as path from 'path';

/** Where `docShot` writes. The docs build sets it. A local run writes to /tmp. */
export const SHOT_DIR = process.env.SHOT_DIR || '/tmp/signal-lights-shots';

/** What part of the page a shot shows. Leave it unset for the viewport. */
export interface DocShotOptions {
  fullPage?: boolean;
  clip?: { x: number; y: number; width: number; height: number };
  /** Shoot this element only, with the element screenshot of Playwright. */
  element?: Locator;
}

const NAME = /^[a-z0-9][a-z0-9-]*$/;

/**
 * Write the screenshot *name*.png into SHOT_DIR and return its path.
 *
 * Give *name* as a string literal (or a ternary of 2 literals) at the call site.
 * `ci/check_images.py` reads the call sites to find the producer of each guide image,
 * and it fails on a name that it cannot read.
 */
export async function docShot(page: Page, name: string, opts: DocShotOptions = {}): Promise<string> {
  if (!NAME.test(name)) throw new Error(`docShot: bad name ${JSON.stringify(name)}`);
  const file = path.join(SHOT_DIR, `${name}.png`);
  // The pointer of an earlier step can leave a hover look on a button.
  await page.mouse.move(0, 0);
  const { element, ...shot } = opts;
  if (element) {
    await element.screenshot({ path: file, animations: 'disabled' });
  } else {
    await page.screenshot({ path: file, animations: 'disabled', ...shot });
  }
  return file;
}
