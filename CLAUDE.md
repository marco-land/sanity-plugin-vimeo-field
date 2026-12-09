# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Do not add Co-Authored-By lines to commit messages.

## Overview

Sanity Studio v6/v7 plugin that syncs Vimeo videos into Sanity as first-class `vimeoVideo` documents and provides a custom reference field with a visual picker. Videos are fetched from the Vimeo API and stored/updated via `createOrReplace`.

## Commands

- **Build:** `pnpm build` (cleans dist, verifies package, builds with pkg-utils)
- **Watch:** `pnpm watch` (rebuild on changes)
- **Lint:** `pnpm lint` (ESLint 8 with the sanity/typescript/react presets; no Prettier)
- **Typecheck:** `npx tsc --noEmit` (also run by `pnpm build` via plugin-kit verify)
- **Dev in Studio:** `pnpm link-watch` (hot-reload via @sanity/plugin-kit)

Package manager is **pnpm**. No test suite exists.

## Architecture

Built with `@sanity/plugin-kit` and `@sanity/pkg-utils`. Entry point: `src/index.ts`.

### Exports (from `src/index.ts`)

- **`vimeoField`** — `definePlugin` that registers the `vimeoVideo` document type (its create templates are filtered out), the `vimeo` object type, and the "Vimeo Library" tool. Goes in `sanity.config.ts` plugins array.
- **`vimeoSchemaType`** — The `vimeo` object type definition (registered by the plugin). Contains a reference to `vimeoVideo` with the custom `VimeoReferenceInput` component. Used as `type: 'vimeo'` in a document's fields array.
- **`syncVimeoVideos(accessToken, client)`** — Fetches all videos from `GET /me/videos` (paginated), upserts them as `vimeoVideo` documents, and marks existing documents not returned by the API as `stale: true` (skipped when any video failed to map, since the listing is then incomplete). Returns `{ synced, stale, errors }`.
- **`refreshSingleVideo(vimeoId, accessToken, client)`** — Fetches and upserts a single video by ID. On a 404 it marks the document stale and throws.
- **`deleteStaleVideos(client)`** — Deletes all stale `vimeoVideo` documents; skips docs still referenced by other documents. Returns `{ deleted, skipped }`.
- **`vimeoVideoType`** — The raw Sanity document type definition, re-exported for advanced use.
- **`VimeoVideo`** — TypeScript type for the `vimeoVideo` document shape, for frontend use.

### Source files

- **`src/schema/vimeoVideo.ts`** — `vimeoVideo` document type definition (vimeoId, name, duration, width, height, privacy, lastSynced, stale, pictures, files, play). Uses `liveEdit: true` and `readOnly: true`.
- **`src/schema/vimeoField.ts`** — The `vimeo` object type. Its `asset` field is a **weak** reference to `vimeoVideo` with the custom `VimeoReferenceInput` component.
- **`src/lib/syncVimeoVideos.ts`** — Sync engine. `syncVimeoVideos` paginates through `GET /me/videos`, maps responses to document shape, batches upserts in transactions (`commitInBatches`, 25 per transaction), then marks documents missing from the API response as stale. `refreshSingleVideo` fetches and upserts one video. `deleteStaleVideos` bulk-deletes stale docs, skipping ones with inbound references.
- **`src/components/VimeoReferenceInput.tsx`** — Custom input component for the reference field. Empty state shows "Select Video" button; populated state shows thumbnail, title, privacy badge, duration, lastSynced, with Change/Refresh/Remove actions (caution tone + "Stale" badge when the video is stale). Selecting a video writes a weak reference (`_weak: true`).
- **`src/components/VimeoVideoGrid.tsx`** — Shared grid used by the picker dialog and the Vimeo Library tool. Search, "Sync from Vimeo", and "Remove Stale (N)" actions; stale videos get a critical "Stale" badge.
- **`src/components/VimeoLibraryTool.tsx`** — Studio tool ("Vimeo Library") wrapping `VimeoVideoGrid` with token settings.
- **`src/components/VimeoTokenSettings.tsx`** — `VimeoTokenSettings` (the `@sanity/studio-secrets` settings view) and `MissingTokenNotice`, shared by the tool and the input.
- **`src/lib/studio.ts`** — Studio hooks and constants: `useVimeoToken()`, `useVimeoClient()` (pinned API version), the secrets namespace and keys.
- **`src/utils/format.ts`** — Display helpers: `formatDuration`, `formatDate`, `pickThumbnail`, `pickLowResVideo`, `privacyLabel`, `privacyTone`.
- **`src/utils/types.ts`** — `VimeoVideo` TypeScript interface for the document shape; its sub-types are also used for the Vimeo API response in the sync engine.

### Key patterns

- Vimeo access token is stored via `@sanity/studio-secrets` (namespace `vimeo`), not environment variables.
- Document IDs are deterministic: `vimeoVideo-{numericVimeoId}`.
- The Vimeo API fields requested: `uri,name,duration,width,height,pictures,files,play,privacy.view`.
- Array items in Sanity documents use `_key` fields (e.g. `{width}x{height}` for picture sizes) and `_type: 'object'`; plain nested objects carry no `_type`.
- Only use `@sanity/ui` layout props shared by v3 and v4 (`Flex`/`Grid` + `gap`, inline `gridTemplateColumns`); v4 dropped `space` and `columns`.

## Notes

- Requires Sanity Studio v6.27+ or v7, React 19.2.2+ and Node.js 22.12+ (`@sanity/studio-secrets` 5 has the same floor).
- `@sanity/ui` is a regular dependency on `^4` (plugin-kit rejects it in `peerDependencies`); keep the range matching the Studio's (`sanity` 7 uses `^4.4.16`) so it dedupes.
- `sanityPlugin.verifyPackage.sanityV2Json: false` — the Studio v2 compatibility shim (`sanity.json`, `v2-incompatible.js`) was removed.
- `verifyPackage.oxlint`/`oxfmt`/`bannedFiles` are `false`: plugin-kit 12 defaults to oxlint/oxfmt, but this repo keeps ESLint.
- ESLint stays on 8 with `.eslintrc`: `eslint-config-sanity` ships only the legacy format.
- Build output goes to `dist/` (ESM only + types); there is no CommonJS build.
