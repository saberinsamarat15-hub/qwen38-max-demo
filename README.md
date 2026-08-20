# Qwen38 Max Demo

A small Vite, React, and TypeScript welcome page with a persisted, accessible dark-mode switch.

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run test # watch mode
npm run test:run
npx playwright install chromium
npm run test:e2e
```

The development server, production preview, and Playwright preview all use the fixed address `0.0.0.0:4173`. They use `strictPort`, so start them sequentially: a command exits rather than choosing a different port if that port is already occupied.

`npm run test:e2e` runs `pretest:e2e` first, so it creates a production build before Playwright starts its managed preview server.

For a platform public preview, build the app and run `npm run preview`; then expose port `4173`. Vite is configured to allow the platform preview host.

## Theme behavior

The page applies a theme before CSS and React load to avoid a visible flash. The small inline bootstrap intentionally mirrors the storage key and saved/system/light precedence in `src/theme.ts`; its contract test keeps those invariants aligned. React repairs a missing or invalid root theme at render time as a defensive fallback. An explicit choice is stored as either `light` or `dark` in `localStorage` under `qwen38-theme`. On first visit (or after an invalid saved value), it uses the device's `prefers-color-scheme` setting, falling back to light when that setting is unavailable. There is intentionally no third “system” mode.
