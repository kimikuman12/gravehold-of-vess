# GRAVEHOLD OF VESS

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/gravehold-of-vess/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/gravehold-of-vess/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Turn-based tactics where **every fallen unit becomes grave-terrain**: stand on
friendly graves for +ATK, raise them back with necromancers, deny the enemy
theirs. The map is a ledger of the dead, and optimal play changes as it fills.

## Breadth
- **7 modes**: Campaign of the Hundred Graves, Skirmish, Siege of Vess, Escort
  the Lantern, Hundred Waves survival, 60 Grave Puzzles, 30-rung Arena Ladder
- **100 campaign maps** across 10 chapters, **24 named bosses**
- **96 unit forms** (8 factions × 12 classes), **48 abilities**, **36 relics**,
  **14 terrains**
- Initiative turn order, movement BFS with terrain costs, attack ranges,
  grave-empowerment, raise-grave resurrection, enemy AI with grave denial and
  focus fire, campaign progression saved locally

## Play
Open `game/index.html` in a desktop browser, or run `node serve.ts`.
Click a blue unit (blue tiles are its moves), click a foe in range to strike.
Keys: 1–7 modes · E end turn · A ability · C campaign map · R roster · M modes.

## Layout
- `game/src/data.js` — modes/factions/classes/abilities/relics/bosses/terrains matrices
- `game/src/engine.js` — grid, movement, combat, graves, abilities, turn order
- `game/src/ai.js` — enemy AI: focus fire, grave denial, boss behaviour
- `game/src/render.js` — canvas rendering of battle, campaign, roster, modes
- `game/src/main.js` — screens, input, progression
- `main.ts` — hand-in: copies game/ + screenshots/ and writes the dossier
