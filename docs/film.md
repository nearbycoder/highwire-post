# Cutting the Highwire Post trailer

[Watch with captions](https://nearbycoder.github.io/highwire-post/#trailer) · [MP4](../site/media/trailer-720.mp4) · [English WebVTT](../site/media/trailer.vtt) · [Dialogue and score](sound.md)

Nell tells the story in eight voice takes. She opens with a safety tip, describes the first working trolley and only then admits whose mail keeps coming back. The film leaves the envelope sealed for the player.

## What the camera saw

[The camera script](../scripts/capture.mjs) starts the checked-in game in Chromium with a new browser context and an empty postbook. A pilot reads the dial, presses Space, X and W, clicks the same menus as a player, pays for its upgrades and weaves the seven spools. It completes the crossing and unlocks Express. It does not inject a save or write to game memory.

The browser harness delivers evenly spaced animation frames at 30 Hz. This lets the camera keep every frame even if saving a JPEG takes longer than a frame interval. The solver still runs at 120 Hz. Flight shots come straight from the game canvas, without the HTML controls over it. Atlas and braid shots capture the full browser viewport. A separate [animated end card](../scripts/endcard.mjs) combines the cover, type and stamp artwork used on the site.

The numbers in the [edit script](../scripts/trailer.mjs) are start frames on a 1,350-frame timeline. The preceding shot supplies the extra frames for each dissolve.

| Start frame | Time | Picture |
| ---: | ---: | --- |
| 0 | 0.00 s | A close view of the Starling roof opens into a full swing |
| 159 | 5.30 s | Pip vaults through the glasshouse route |
| 239 | 7.97 s | Rail grind and launch |
| 328 | 10.93 s | Landing in Bellwether |
| 404 | 13.47 s | The operating lines in the atlas |
| 480 | 16.00 s | A ride with the first paying passenger |
| 635 | 21.17 s | Up into the Frost Line |
| 710 | 23.67 s | Night Mail |
| 787 | 26.23 s | The coast at Gull Point |
| 873 | 29.10 s | Highwater beyond the sea |
| 933 | 31.10 s | Seven clicks in the braiding room |
| 1069 | 35.63 s | The Long Reply in flight |
| 1214 | 40.47 s | Title, play address and postmark |

## Sound and captions

[The mixer](../scripts/trailer-mix.mjs) builds a 48 kHz stereo bed from the original trailer cue, *First Class at Sundown*. It places recorded speech and effects by timestamp, pans the seven spool clicks and eases the score down around Nell's voice. A two-pass loudness normalization targets −16 LUFS integrated and −1.7 dBTP. The release mix used the uncompressed production takes. A clean checkout uses the same edited performances from the shipped MP3s, including cuts from the effects reel. This gives the same edit with a small difference in encoding.

The 18 WebVTT cues include the eight spoken lines and selected sounds. The transcript test checks every word against [the game captions](../site/play/captions.js). Browser tests check actual first-line playback and seek to the reveal at 26.46 seconds. The player opens captioned by default. Following the direct `#trailer` link waits for the viewer to start playback.

The final master is a 45-second fast-start MP4, 1280 × 720, 30 fps, H.264 High 3.1, 4:2:0 BT.709, with 48 kHz stereo AAC-LC. The file has 1,350 video frames and weighs 24,110,876 bytes.

## Reproduce the cut

Use Node, the locked development packages, Playwright's Chromium and a build of FFmpeg with libx264, AAC, loudnorm, zoompan and xfade. The release used FFmpeg 9.0.2. Allow several minutes and about 2 GB of free scratch space. Run these from the repository root.

```sh
npm ci
npx playwright install chromium
npm run film:capture
node scripts/trailer-mix.mjs .studio/film
node scripts/trailer.mjs .studio/film .studio/review.mp4
```

`npm run film:edit` combines the last two stages and **replaces the release MP4**. The commands above leave it alone. To inspect a new encode, play the whole cut with [trailer.vtt](../site/media/trailer.vtt) and check the media details.

```sh
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames .studio/review.mp4
ffmpeg -nostats -i .studio/review.mp4 -vn -af ebur128=peak=true -f null -
```

[The gallery](../site/media/) uses four full 1280 × 720 screenshots with controls. They are captured during the same run as the moving images. After capture, these ImageMagick commands write a review set into the scratch directory.

```sh
for pair in first-rise4:flight chimes-jump2:chimes trolley-rider:coach frost-rise3:frost
do
  magick ".studio/film/photos/${pair%:*}.png" -strip -quality 91 ".studio/film/${pair#*:}.webp"
done
```

Small differences in clouds, loose scarf movement, particles and browser font rendering are expected. Regenerating the film or opening the game does not call any generation service.

## Public media

| Asset | Project-relative path |
| --- | --- |
| Landscape illustration, 1672 × 941 | [media/cover.webp](../site/media/cover.webp) |
| Trailer | [media/trailer-720.mp4](../site/media/trailer-720.mp4) |
| English captions | [media/trailer.vtt](../site/media/trailer.vtt) |
| Nell's clean line, 4.84 seconds | [media/nell.mp3](../site/media/nell.mp3) |

> First rule of the mountain post. Always let go before the mountain.

For attribution and reuse, see [credits](../CREDITS.md).
