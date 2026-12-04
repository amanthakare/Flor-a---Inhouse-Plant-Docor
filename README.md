# VERDANT — Bring Nature Home

Indoor plant discovery, botanical interior styling and plant care. A client-only web app: no accounts, no backend, no API keys.

## Features
Plant library (24 plants, search / filter / sort / favourites) · plant profiles with a compatibility guide · 10 room styling guides and 8 themes · Green Corner Generator · Balcony Studio · My Space room designer with photo upload · Find My Perfect Plant (rules-based) · care schedules and reminders · botanical journal · inspiration gallery · 8 collections.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
npm run typecheck  # not yet run on the React components (React types were unavailable)
npm test           # logic tests
node tests/e2e.mjs # browser tests; needs Playwright and a running dev server
```

## Stack
React 19, TypeScript, Tailwind CSS 4, Zod, Lucide icons (via `react-icons`), built with esbuild.

The original brief asked for Vite, Framer Motion, React Router and React Hook Form. They could not be installed in the environment that built this version, so it uses an esbuild script (`scripts/build.mjs`), CSS animations, a small history router (`src/components/navigation/router.tsx`) and native forms validated with Zod.

## Limits
- Data lives in `localStorage` for one browser. Clearing site data removes it.
- Browser notifications are optional and only fire while the site is open.
- There is no AI: room photos are not analysed, and recommendations follow visible rules.
- Photos are loaded from Unsplash (see `src/data/images.ts`). Those marked "Representative photo" are not confirmed to show that species; replace them with verified photography.
- Layout previews are illustrations, not to scale.
- Care and pet-safety notes are general guidance.

## Deploy (Vercel)
`vercel.json` sets the build command (tests, build), the `dist` output and SPA rewrites. Import the repository in Vercel; no environment variables are needed.

© VERDANT. Designed and Maintained by Aman Thakare.
