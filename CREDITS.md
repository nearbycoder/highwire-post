# Highwire Post · Credits and reuse

Highwire Post is an original game by [nearbycoder](https://github.com/nearbycoder), made with OpenAI Codex. Pip, Postmaster Nell, Ruth and the towns of the Upper Reaches belong to this story. The goat paid in full.

## Code

The [MIT license](LICENSE) covers the original game and site code, build scripts, tests and documentation. The playable build includes the [Blood source](post/) compiled to WebAssembly with [Blood](https://blood-lang.org/) 0.0.24. The [Blood license](site/licenses/blood.txt) accompanies the binary. Blood is copyright © 2026 Anomaly.

The rendering, vector motifs, animated courier, cloth, weather, architecture, machinery, UI, atlas and postcard compositor are part of this repository. There are no third-party game engines, ad scripts, analytics or remote model calls in the playable build.

## Original media

To the extent that rights apply and nearbycoder can grant them, the game's original illustrations, audio, dialogue, screenshots, postcards, trailer and captions are available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Retain attribution and the license link, and indicate changes. The font software retains its own licenses.

Suggested credit for media follows.

> Highwire Post by nearbycoder, [original project](https://github.com/nearbycoder/highwire-post). Art made with OpenAI ImageGen and audio with OpenAI Sound. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- **Illustrations.** Built-in OpenAI ImageGen produced the cover, skies, ridges, alpine stations, atlas, drifting town, stamps, Nell portrait and the reunion at Highwater. See [painting notes and original prompts](docs/art-direction.md).
- **Music and effects.** OpenAI Sound produced four original scores and three effects reels. The mandolin flight theme, post-office waltz and rescue music play in the game. The fourth score was made for the film.
- **Postmaster Nell.** Original dialogue performed with an OpenAI Sound Voicecaster preset. Nell narrates the trailer in character. The playable game and the trailer use the same recordings. See [sound design, transcript and prompts](docs/sound.md).
- **Film and screenshots.** Captured directly from the playable release with the browser automation scripts in [scripts](scripts/). See [making the trailer](docs/film.md) for the capture path, edit and mix.

## Type

The Latin WOFF2 files in [site/fonts](site/fonts/) are distributed locally under the SIL Open Font License 1.1. The corresponding copyright and license texts ship with the game.

| Family | Source | Files and notices |
| --- | --- | --- |
| Fraunces | [The Fraunces Project Authors](https://github.com/undercasetype/Fraunces) · @fontsource-variable/fraunces 6.0.1 | Variable upright and italic · [OFL](site/fonts/LICENSE-fraunces.txt) |
| Figtree | [The Figtree Project Authors](https://github.com/erikdkennedy/figtree) · @fontsource-variable/figtree 6.0.0 | Variable upright · [OFL](site/fonts/LICENSE-figtree.txt) |
| Barlow Condensed | [The Barlow Project Authors](https://github.com/jpt/barlow) · @fontsource/barlow-condensed 6.0.1 | Bold upright · [OFL](site/fonts/LICENSE-barlow-condensed.txt) |

The development tools include [Playwright](https://github.com/microsoft/playwright), [axe-core](https://github.com/dequelabs/axe-core), [FFmpeg](https://ffmpeg.org/) and [ImageMagick](https://imagemagick.org/). Only the resulting site, playable game and media are served to players. The source tree's development dependencies are recorded in [package-lock.json](package-lock.json).
