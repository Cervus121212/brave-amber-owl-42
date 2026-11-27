# Turkey Run — The Great Thanksgiving Escape

An original 2D canvas turkey escape game for make.fun's `turkey-run-game-01`
bounty ($250, official).

You are a turkey on Thanksgiving morning. The farmer is right behind you,
the oven is already lit, and carving knives fall from the rafters. Run
1,500 metres from the farmyard, through the barn, across the kitchen, and
out the forest gate — or become dinner.

## How to play

- **Space / ↑ / W** — jump (press again mid-air for a double jump)
- **↓ / S** — slide, and hide inside a haystack when one is near
- **Shift / X** — dash (bursts forward, pushes the farmer back, 2.5 s cooldown)
- **P** — pause, **M** — mute, **R** — restart, click also jumps

Corn pushes the farmer back; golden feathers are worth 250 points. Every
stumble lets the farmer close in — if he reaches you, you're caught. Three
lives. The farmer searches the barn when you hide, sprints when he's close.

## What's inside

- `game/index.html` + `game/style.css` — page chrome
- `game/src/config.js` — all tuning in one place
- `game/src/random.js` — seeded RNG (same `?seed=N`, same farm)
- `game/src/world.js` — physics, spawning, farmer AI, three stages
- `game/src/render.js` — all art drawn in code, autumn palette
- `game/src/audio.js` — procedural WebAudio sounds, no audio files
- `game/src/input.js` — keyboard + mouse
- `game/src/shots.js` — staged screenshot scenes (`?shot=title|play|kitchen|escaped|caught`)
- `game/src/main.js` — boot + fixed-step loop
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)

No network requests, no external assets, no libraries. Play it with
`node serve.ts` → http://localhost:8080, or open `game/index.html` directly.

## License

MIT — see LICENSE.
