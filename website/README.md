---
title: Documentation site
summary: How the Docusaurus docs site is generated, built, previewed and deployed, for maintainers.
---

# Documentation site

This is the user documentation site of the integration. It uses
[Docusaurus](https://docusaurus.io/). GitHub Pages serves it at
**https://prestomation.github.io/ha-signal-lights/**.

It has 2 sidebars:

- **User Guide** (at `/docs`): how to install and use the integration.
- **Developer Guide** (at `/developer`): the architecture design doc.

## Edit the canonical sources

The content pages are not written in `website/`. `scripts/sync-docs.mjs` generates them from
the canonical Markdown in the repository and rewrites links and images:

| Source (canonical) | Generated (gitignored) |
|---|---|
| `docs/guide/**/*.md` (one file per page) | website/docs/guide/ (User Guide) |
| `CHANGELOG.md` | website/docs/release-notes.md |
| `docs/design/architecture.md` | website/developer/architecture.md |

The list of pages is `USER_SECTIONS` and `DEV_DOCS` in `website/scripts/doc-map.mjs`. The
build fails if a file in `docs/guide/` has no entry, or if an entry has no file.

To change the docs, edit `docs/guide/**/*.md` or `docs/design/architecture.md`. Never edit
the generated trees: each `npm run sync` deletes and rebuilds them. The only hand-written
pages in `website/` are the landing page (`src/pages/index.tsx`) and the User Guide intro
(`website/docs/intro.md`).

`docs/guide/` is the full user documentation. `README.md` is only the front page of the
repository.

## Local development

```bash
cd website
npm install
npm start        # dev server with live reload at http://localhost:3000/ha-signal-lights/
npm run build    # production build into website/build
npm run typecheck
```

`npm run sync` runs before `start`, `build` and `typecheck`. `scripts/sync-assets.mjs` copies
the images from `../docs/images` into `static/img/screenshots/` if that folder exists.
`scripts/sync-docs.mjs` generates the content pages.

To build with the guide images, run `bash ci/capture-docs.sh /tmp/shots` in the repository root
and set `DOCS_SHOT_DIR=/tmp/shots`. A build with no `DOCS_SHOT_DIR` has no guide images and only
warns. A build with it fails on a missing image.

## Deployment

- **`docs-deploy.yml`** is a reusable workflow (`workflow_call`). The `deploy-docs` job in
  `release.yml` calls it after a stable release. It checks out the release tag from the
  `ref` input, sets `DOCS_VERSION` from `manifest.json` and publishes to the root of the
  `gh-pages` branch. A beta release does not publish docs.
  - `workflow_dispatch` is available for a manual deploy. Pass a `ref` such as `v1.3.2` to
    build a release tag, or leave it empty to build the branch HEAD.
  - The site URL takes the repository name, so a fork needs no change.
- **`docs-preview.yml`** runs on PRs that change `website/**`, `CHANGELOG.md` or `docs/**`.
  It publishes a preview under `pr-preview/pr-<n>/` on the `gh-pages` branch and posts a
  comment with the URL. A second comment links to each page that the PR changed. The
  preview is deleted when the PR closes.

Both workflows publish to the `gh-pages` branch. GitHub Pages must be set to **Deploy from a
branch**, branch `gh-pages`, folder `/ (root)`. The production deploy keeps `pr-preview/` and
`next/`, so it does not delete open previews.
