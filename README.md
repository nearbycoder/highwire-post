# Highwire Post

[**Play in your browser**](https://nearbycoder.github.io/highwire-post/play/) · [Unfold the postal atlas](https://nearbycoder.github.io/highwire-post/) · [Watch the 45-second trailer](https://nearbycoder.github.io/highwire-post/#trailer) · [English captions](site/media/trailer.vtt)

![Pip swings past a cliffside post office on a strand of golden silk.](site/media/cover.webp)

> First rule of the mountain post. Always let go before the mountain.
> — Postmaster Nell

Pip has a spool of silk, a satchel of letters and a long way down. Swing between cliff towns, vault over chimneys and grind the rails through the clouds. A working mail cable stays behind on every route you finish. Soon the first trolley comes along. Its passenger is a goat.

Then the letters start coming back.

Highwire Post is a short momentum platformer with a working postal network. The whole game runs in the browser. No account, installation or purchase is needed.

## Your first delivery

Hold **Cast** to catch a brass ring. Watch the needle at the bottom of the screen. Tap **Kick** under the pivot, let go of Cast as the needle enters gold and hold again to reach the next ring. Pip runs downhill automatically. Try for three perfect releases in a row on **The Baker’s Mile**. A late letter still gets delivered.

| Action | Keyboard | Mouse | Touch | Standard pad |
| --- | --- | --- | --- | --- |
| Cast silk, release to fly | Space | Left | Cast or open sky | A / RT |
| Pump or vault | X | Right | Kick | X / LB |
| Reel in, choose a high ring, use a lift | W / ↑ | Middle | Reel | Y / RB / LT |
| Pause or go back | Esc / P | Pause or Back | Pause or Back | Start / B |
| Retry | R | Pause → Retry | Pause → Retry | Select |
| Move through menus | Arrows / Tab | Point | Scroll | D-pad / left stick |
| Choose | Enter / Space | Click | Tap | A |
| Mute | M | Speaker | Speaker | Left stick click |

- **Land on a rail** from above to grind. Kick at its edge for a vault. After the first delivery, a spring gives you a midair vault after each catch or landing.
- **Ride a trolley** by pressing Reel alone at the start of a served inland route. Kick to jump off. The first fare powers lifts for later deliveries.
- **Choose your pace.** Classic eases you into the first run. Breeze slows flight and widens the timing window. Guided can take you all the way through the story by holding Cast on each run. Switch from Settings, including while paused.
- **Adjust the presentation.** Settings has separate music, effects and voice levels, captions, extra prompts, a best-time ghost, reduced motion and a 30 fps mode. Focus loss pauses flight. Some browsers need a click, tap or key before allowing gamepad audio.

## A little further down the line

Two routes out of Bellwether meet again at Blueglass. Complete both arms to continue into the night. There are eight routes and 61 spans in all. The final delivery uses the actual lines you built. No upgrades, timed awards or waiting periods block the story.

![A swing on the first route, captured in the playable game.](site/media/flight.webp)

Stamps from deliveries, town favors and trolley fares pay for five more tools and four improvements at each of eight depots. After the credits, race the headwind, chase low bells or pass through high gates in **24 Express contracts**. A personal postcard in Letters keeps the order of your first crossing. The illustrated atlas on the website holds three collectible postmarks and a scarf for Pip.

Progress stays on this device in your browser's local storage. Reopening a route returns you to the last relay with elapsed time and penalties intact. Up to four minutes of missed trolley fares accrue while away. If storage is blocked you can still finish the game in one tab. The [save format](site/play/archive.js) uses `nearby.highwire-post.v1`, with separate keys for route ghosts and the website atlas.

## Run locally

The playable build is checked in. A static HTTP server is enough. With a recent Node.js release you can run the following from the repository root, even before installing development dependencies.

```sh
node scripts/serve.mjs
```

Open [the local atlas](http://127.0.0.1:4186/highwire-post/) or [the game](http://127.0.0.1:4186/highwire-post/play/). Set `PORT` to change the loopback port. Opening the HTML through `file://` will prevent the browser from fetching modules and WebAssembly.

## Build and test

The [Blood](https://blood-lang.org/) 0.0.28 package in [post](post/) owns the simulation and rules. JavaScript provides Canvas rendering, controls, menus, persistence and Web Audio. There is no browser dependency on npm or a remote service.

```sh
npm ci
# If Blood 0.0.28 is not in the standard toolchain location or on PATH
export BLOOD_BIN=/absolute/path/to/blood
npm run build
npm test
npx playwright install chromium
npm run qa
npm run qa:controls
npm run qa:site
npm run qa:trip
npm run qa:sound
npm run qa:release
```

The build wrapper checks the compiler version, uses a checkout-specific cache, runs the Blood tests and compiles a Wasm dynamic library. It regenerates [layout.js](site/play/layout.js) and [game.wasm](site/play/game.wasm) together. Keep `XDG_CACHE_HOME` outside the checkout. The browser tests start their own ephemeral loopback servers. See [test evidence and other suites](docs/testing.md) for the real-time pilots, all 5,040 rescue orders and deployment checks.

For static hosting, publish the **contents** of [site](site/) unchanged. The Pages branch mirrors that directory. All game and media paths are relative to the project prefix.

## Workshop

- [Simulation, progression and save boundaries](docs/design.md)
- [Illustration prompts and art direction](docs/art-direction.md)
- [Recording notes, original sound directions and dialogue](docs/sound.md)
- [Trailer edit, capture and reproduction](docs/film.md)
- [QA and verification](docs/testing.md)

Original code is available under [MIT](LICENSE). Original media is offered under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. See [credits and notices](CREDITS.md) for attribution, bundled typefaces and Blood.

[Buy nearbycoder a coffee](https://buymeacoffee.com/nearbycoder)
