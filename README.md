# Naval Tile Match

A daily tile-matching puzzle for Reddit, inspired by evenings at Naval Beach in Chattogram, Bangladesh. One new puzzle every day, the same for every player, with a weather twist that changes the rules as you play.

Built with Devvit Web (React + TypeScript) and Devvit Redis.

## How to play

1. Open the post and tap **Play today's puzzle**.
2. Tap any tile that is not covered by another tile. It moves into your tray at the bottom.
3. When **3 identical tiles** are in the tray, they clear.
4. Clear all 54 tiles to win. If your tray fills up with no match, you lose.

Tiles are beach favourites: onion fritters 🧅, tea ☕, waves 🌊, sunset 🌅, hilsa 🐟, sampans 🛶, palm trees 🌴, crabs 🦀 and ice cream 🍦.

## The twist: the weather changes every 6 moves

| Weather | Effect |
| --- | --- |
| ☀️ Sunny / 🌫️ Cloudy | No effect. |
| 🌧️ Rainy | One tile type gets soaked (💧) and cannot be picked until the rain passes. |
| 🌊 High Tide | Your tray shrinks by one slot. |

The **next** weather is always shown, so you can plan ahead, for example by emptying your tray before the tide arrives.

## Daily loop

- A new 54-tile puzzle every day, generated from the date, so every player gets the same board and weather.
- Every puzzle is generated to be solvable, but hard.
- Score: 10 points per cleared set, plus 50 for clearing the board.
- A **daily top-10 leaderboard** (Devvit Redis) lets players compare scores.
- A shareable emoji result.

## Project layout

- `src/shared/puzzle.ts` puzzle generation and game rules
- `src/client/game.tsx` game screen (React)
- `src/client/splash.tsx` feed preview
- `src/server/routes/api.ts` daily date and Redis leaderboard
- `devvit.json` app config