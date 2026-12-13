# fishing-game-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kikiady09-commits/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kikiady09-commits/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Saltmere Ledger — a fishing day, kept in ink.** Twelve casts of daylight on one small mere: choose among the Harbour Jetty, the Reed Shallows and the Deep Hole, charge a cast to the depth you want, read the bobber's nibbles against the true bite, then negotiate the reel against a tension meter while the fish surges and rests. Every catch is counted in the top bar, priced by the fishmonger, and written into the logbook; the harbour shop sells rods that cast farther and forgive more, baits that bend which species notice you, a lantern for the night water and a keepnet that pays +25%. Dawn, day, dusk and night each feed different fish — silver dace at first light, reed pike in the stems, mudwhiskers and Old Saltmere in the black deep, and a lantern koi if the mere is feeling generous.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Add `?seed=7` for a different day's luck.

## How to play

- **1 / 2 / 3** (or click the card) — choose where to cast: jetty, reeds, or the deep hole. Spots and hours decide which species are feeding.
- **Hold SPACE / mouse, release** — charge and loose the cast. Farther is deeper: shallows, mid-water, the deep.
- **Watch the bobber** — small dips are nibbles, false alarms. When the **!** flies, **press SPACE** inside the bite window to strike.
- **Hold SPACE to reel, release to ease** — the fish surges and rests; winding through a surge drives the tension meter red and snaps the line. Read the fish, don't mash.
- **B** — harbour shop (↑↓ + Enter). **L** — logbook: today's catches and what the day was worth. **M** mute. **R** fresh page.
- A day is twelve casts. At nightfall the ledger settles: fish, weight, coins — then tomorrow, with your tackle and purse kept.

## Layout

- `game/index.html` — the page: one 1280×720 canvas, nothing fetched.
- `game/src/species.js` — the catalogue: ten species, three spots, day phases, rods, baits, extras.
- `game/src/state.js` — the ledger: purse, catch log, shop shelves, day settlement.
- `game/src/cast.js` — the fishing state machine: charge, cast, nibble, bite, tension fight.
- `game/src/fish.js` — drawing each species true to its shape, fins and markings.
- `game/src/render.js` — the mere at four hours: sky, hills, water, jetty, angler, line.
- `game/src/panels.js` — HUD, meters, catch banner, shop and logbook parchment.
- `game/src/audio.js` — synthesised water and cues; no audio files.
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|dawn|shop|night`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

Screenshots are real renders of the game's own code, staged with `?shot=…&seed=1` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=wk27fxyg&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
