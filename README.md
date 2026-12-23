# Math Rush Version 2.0 — Phase 1

Responsive React + Vite interface prototype for the Math Rush educational adventure website.

## Included in this phase
- Responsive home page
- BM / English language toggle
- Guest nickname entry (local demo only)
- Player dashboard preview
- Character selection (six proposed mascots)
- Numeria world map preview
- Six game cards
- Difficulty level preview
- Rewards / badges preview
- Sound toggle UI

## Important limitations
This is a Phase 1 front-end prototype. It does **not** yet include:
- Fully playable game mechanics
- Real online registration / login
- Supabase database
- Cloud-synced progress
- Production audio assets
- Final character artwork or animations

Guest nickname is stored in the browser's localStorage. The world map and reward screens are previews; unlock rules and award logic will be implemented in later phases.

## Run locally
1. Install Node.js (LTS).
2. Extract this folder.
3. Open a terminal in this folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL shown by Vite.

## Build for deployment
Run `npm run build`. The production output is created in `dist/`.

## Suggested next phase
Phase 2: refine UI/UX, replace emoji placeholders with original character/world assets, and implement real navigation and responsive interaction details before adding the game engines.
