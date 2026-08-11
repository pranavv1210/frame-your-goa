# Frame Your Goa

HH Goa 2026 Builder ID / Frame Generator.

Frame Your Goa is a React, TypeScript, Vite, Framer Motion, and Canvas application for generating Hacker House Goa 2026 identity graphics. Users can upload a JPG, PNG, HEIC, or HEIF photo, enter a short builder identity, switch GOA modes, export a real 1080 x 1080 PNG, and share to X with `#FrameInGoa`.

## Features

- Builder ID and PFP frame outputs.
- Real canvas renderer, independent of the React UI.
- Deterministic Frame Seed and Builder Class.
- Six GOA modes: Sun, Night, Carnival, Monsoon, Heritage, Coast.
- Lazy HEIC/HEIF conversion via dynamic import.
- JPG and PNG support.
- Cover-fit image rendering for portrait, landscape, and square photos.
- PNG download generated from canvas, not a DOM screenshot.
- X share intent with optional Vercel Blob share-page upload.
- Dynamic share page with OG image when Vercel Blob is configured.
- Responsive mobile-first UI with sticky bottom actions on result screens.
- Reduced-motion support and accessible form controls.

## Tech Stack

- React 18
- TypeScript
- Vite
- Framer Motion
- Canvas API
- heic2any
- Vercel Functions
- Vercel Blob

## Architecture

The renderer is the source of truth for generated artifacts.

```txt
src/
  app/              React product flow
  lib/              seed and upload utilities
  renderer/         deterministic canvas artwork system
  types.ts          shared product and renderer types
api/
  share.ts          uploads generated PNG to Vercel Blob
  share-page.ts     HTML page with OG metadata for X previews
```

`renderFrame({ photo, mode, format, profile, seed, builderClass })` returns a PNG `Blob`. React uses that same blob for preview, download, and share upload.

## Local Development

```bash
npm install
npm run dev
```

Open the local Vite URL printed in the terminal.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
npm audit --omit=dev
```

## Environment Variables

```bash
BLOB_READ_WRITE_TOKEN=
```

`BLOB_READ_WRITE_TOKEN` is optional for local generation and downloads. It is required for persistent share pages with generated OG images on Vercel.

## Sharing

Download always works locally from the generated canvas PNG.

For X sharing, the app attempts to POST the generated PNG to `/api/share`. On Vercel with Blob configured, this returns a share page URL whose OG image points at the uploaded generated graphic. If Blob is unavailable, the app still opens X with the required caption and the current app URL.

## Deployment

Deploy to Vercel as a standard Vite app. Add `BLOB_READ_WRITE_TOKEN` in Vercel project environment variables to enable generated share pages.

```bash
npm run build
```

No secrets should be committed. Use `.env.local` for local environment values.
