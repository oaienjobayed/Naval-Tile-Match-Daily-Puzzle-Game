# Naval Tile Match (Devvit Web)

Daily tile-matching puzzle for Reddit. Match 3 tiles, beat the weather (rain soaks a tile type, high tide shrinks the tray).

## Run it (VS Code terminal)
1. Install Node.js 22 or newer (Devvit asks for 24+, so use the latest LTS).
2. `npm install`
3. `npm run login`        (log in with your Reddit account)
4. `npx devvit upload`    (first upload; it asks you to create the app)
5. `npm run dev`          (playtest on a test subreddit you moderate, e.g. r/naval_tiles_dev)
6. In the subreddit menu choose "Create a new post".

## Where things are
- `src/shared/puzzle.ts`  puzzle + game rules (daily seed, weather, scoring)
- `src/client/game.tsx`   game screen (React)
- `src/client/splash.tsx` feed preview screen
- `src/server/routes/api.ts` Redis leaderboard (/api/init, /api/score)
- `devvit.json`           app config
