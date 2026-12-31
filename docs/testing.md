# Testing Highwire Post

The routes below run locally from the repository root. The shipped game has no test menu or level selector that bypasses the postbook. Browser tests use the page's controls. The simulation suites call the exported Blood functions directly.

## Environment and commands

The current Wasm build uses Blood 0.0.28. Its native and Node tests passed on Linux with Node 26.15.1 and npm 11.21.3.

The original release check used Linux, Node 26.10.0, npm 12.1.0, Blood 0.0.24, Playwright 1.66.1 and axe-core 4.14.1. The lockfile pins the JavaScript development packages. Use a Playwright-supported host with the browser libraries and H.264/AAC codecs available. The game itself does not need those development tools.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run build
scripts/blood lint
npm test
npm run qa:braids
npm run qa
npm run qa:controls
npm run qa:site
npm run qa:sound
npm run qa:access
npm run qa:trip
npm run qa:release
```

Every browser suite normally starts its own local server on a free port under `/highwire-post/`. Set `CAPTURE=.studio/check` to keep screenshots outside the release. To test a specific locally installed browser, set `QA_EXE` to its executable or launcher. Firefox and WebKit work with the site and paced trip suites.

```sh
node tests/site.mjs firefox
node tests/site.mjs webkit
node tests/adventure.mjs webkit 390 844
node tests/adventure.mjs firefox 1280 720
node tests/adventure.mjs chromium 568 320
node tests/controls.mjs pad
```

## Simulation checks

- **Build.** [scripts/build](../scripts/build) runs the Blood package checks and 11 native tests, then compiles the release cdylib for `wasm32-unknown-unknown` and regenerates the typed host layout. A fresh compiler cache and a second source directory produced identical Wasm and layout files. The current binary is 43,873 bytes. Blood lint reported zero findings.
- **Native cases.** [Flight tests](../post/flight_tests.blood) cover the taut silk constraint and tangential impulse, the reel, spring, trolley, gates, resume validation and landing above or below the counter. [Service tests](../post/service_tests.blood) cover the two branches, fares, unique spools, independent depots and the one-use signal lamp.
- **Wasm and content.** The 15 Node tests cover the standalone module, layout, time display, relay recovery, invalid saves, blocked storage, two-tab conflicts, trophies, stamps, media, transcript and fast-start MP4 structure. [The Wasm pilot](../tests/wasm.test.mjs) plays for all eight favors, 24 red stamps, 24 regular stars, all 24 Express seals and 32 depot improvements. It buys the improvements with earned stamps and plays repeat jobs for the last levels.
- **Rescue.** [braids.mjs](../tests/braids.mjs) earns all seven inland profiles from a fresh book in Guided mode with no purchases. It tests every permutation of those seven spools, holding Cast. All 5,040 orders tied 14 knots with zero falls. Simulated times ranged from 44.07 to 47.49 seconds. This exhausts orderings of that earned set of profiles. Different players can record other heights.

## In the browser

[The controls suite](../tests/browser.mjs) exercises keyboard navigation and timing, mute, pause on blur, retry, mouse-button combinations, trolley boarding, upgrades, two simultaneous touch contacts, rotation during a run and a simulated standard gamepad. It also verifies disabled storage and two tabs exchanging ownership without losing the active relay. The title and flight checks cover 11 viewports from 320 × 568 to 1920 × 1080.

[The single-device suite](../tests/controls.mjs) starts four new postbooks. Each uses just one of keyboard, mouse, touch or standard gamepad to change assistance, pause, resume, retry, buy equipment, invest in a depot, complete all eight deliveries, light the lamp, reach the credits and earn a Night bells seal. The tests pace animation frames, use actual browser input handlers and check the saved result.

[The paced trip](../tests/adventure.mjs) follows the other branch order. It refreshes during assembly of the braid, at sea, before passing over the letter, at the reunion and on the credits page. It checks the 1680 × 1050 PNG download and original braid order, finishes an Express contract and opens the service ledger and archived letters. A caption check makes sure a recording can end without shifting the first receipt's buttons. Full runs covered Chromium, Firefox and WebKit, with small portrait and landscape views as well as desktop.

[The atlas suite](../tests/site.mjs) checks 13 sizes including the responsive breakpoint, the shareable trailer link, playback, active English cues and seeking, picture browsing, folding, all three postmarks, the practice swing and the scarf handoff. It repeats the phone flow with storage blocked. The Chromium, Firefox and WebKit runs use the self-hosted media.

[Accessibility checks](../tests/access.mjs) use local axe-core with WCAG 2.0, 2.1 and 2.2 A and AA tags and best practices. The atlas, completed postmarks, title, flight and pause screens at 1280 × 800 and 390 × 844 returned no listed violations. The paced trip audits the individual game sheets too. Separate assertions check the practice button's visible name, gallery target sizes and horizontal overflow.

## Real-time routes

[The journey](../tests/journey.mjs) leaves the clock alone. The pilot reads the same swing cue and moving needle shown to the player. It visits the outfit and depot, takes both roads to Blueglass, completes the final braid, delivers the letter, views the credits, opens Express and reloads. Run each profile separately.

```sh
npm run qa:journey -- novice
npm run qa:journey -- expert
npm run qa:journey -- guided
```

The slower Classic pilot reads the manual, allows reading time per note and uses variable reaction delays. The faster pilot pumps more often and moves through the menus quickly. Guided holds one button for flight. The table records scripted, fall-free browser runs. Human completion times can vary. A missed catch, a different route or stopping to chase marks changes the result.

| Profile | Title to Express | Time in flight including arrival | Sum of eight route watches |
| --- | ---: | ---: | ---: |
| Classic with reading and reaction delays | 8 min 01.5 s | 277.2 s | 261.74 s |
| Classic with quick releases | 4 min 31.3 s | 230.2 s | 214.38 s |
| Guided with one held button | 6 min 02.9 s | 255.0 s | 197.28 s |

The watch uses simulation time. The other columns use elapsed time. The first line was 17.60 seconds on the slower Classic pilot's watch and 15.17 seconds on the faster one. The local challenge is a chain of three perfect releases, with a separate 19-second star for time.

## Picture and sound

[The sound test](../tests/sound.mjs) requests the 17 self-hosted MP3 files and decodes them with Web Audio. It checks durations and looks for a signal in every voice, score and individual effect. Pass `firefox` or `webkit` as a command argument to check a different decoder. The same script accepts `QA_ROOT` for the live site.

Review captures included takeoff, each district, active trolleys, the braid, the crossing, both letters, the postcard, narrow touch screens and landscape controls. A live browser audio recording covered the first swing, delivery, new spring, mute and unmute. The review led to quieter clips and zips, extra space under Nell's voice and small pitch changes as the swing speeds up. The finished MP4 was decoded, listened to in full and checked at successive frames against the cue sheet. See [film.md](film.md) for rendering and codec checks.

## Static and production checks

[release.mjs](../tests/release.mjs) fetches every non-hidden file in the published tree, checks media and script MIME types, compares downloaded bytes with the checkout, instantiates the fetched Wasm and requests a 64-byte slice of the trailer. Use a trailing slash with the project prefix.

```sh
export QA_ROOT=https://nearbycoder.github.io/highwire-post/
npm run qa:release
npm run qa:site
npm run qa:trip
npm run qa:sound
```

The tests store all progress in a temporary browser profile. The live probes make ordinary GET requests. The release check accepts the local server's `audio/mpeg` and GitHub Pages' `audio/mp3` MIME types, with identical byte, decoding and duration checks.

On 27 December 2026, [the Pages build](https://github.com/nearbycoder/highwire-post/commit/393829f5e5f4bd12b50ff2f19ae16ceb9b2db31c) served all 74 non-hidden files unchanged, totaling 36,878,418 bytes. The live Chromium run finished the story at 390 × 844, resumed at sea, saved the postcard and earned a Night bells seal. Gallery, trailer, captions, byte ranges and the atlas reward passed on the public URLs. All 36 audio checks passed against Pages in Chromium, Firefox and WebKit. A separate live browser recording confirmed the flight score, effects, Nell's first three speeches and the mute control.

## Limits

Touch was exercised through browser touch events and real multitouch emulation. Gamepad input used an injected standard mapping through `navigator.getGamepads()`. The checks did not use physical controllers, phone hardware or an iOS Safari installation. The WebKit run used Playwright's Linux build with local shared libraries. Browser codec availability and audio activation policies vary. Automated accessibility checks do not verify canvas readability, every assistive technology or comfort with motion.
