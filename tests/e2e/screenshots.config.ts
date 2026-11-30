/**
 * Config of the guide captures (screenshots.capture.ts). The docs build runs it through
 * ci/capture-docs.sh. A capture is not part of the e2e suite: the file name does not
 * match *.spec.ts.
 */
import { defineConfig } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'screenshots.capture.ts',
  retries: 2,
  // A capture shows the same pixels for the same UI, so it uses 1 fixed size.
  // The project sets the viewport, and a project wins over the top-level `use`.
  projects: (base.projects ?? []).map((project) => ({
    ...project,
    use: {
      ...project.use,
      // The tallest card (a form open) must fit the viewport, so a shot is a clip of the
      // page and needs no scroll.
      viewport: { width: 1280, height: 1500 },
    },
  })),
  use: {
    ...base.use,
    // Block service workers. On localhost, the Home Assistant frontend registers one in
    // each browser context. It reloads the page when it takes control, some seconds after
    // the first load, and a reload closes an open form in the middle of a capture.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
});
