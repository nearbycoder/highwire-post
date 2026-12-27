# The sound of the mountain post

A carabiner closes on the catch. A quick snap and a slip of wind follow the release. A run of good releases lifts the little brass chime in pitch. The long ring belongs to the town. Pulling in the silk runs a ratchet, the wind follows the courier's speed and the bell at the door gives way to paper as the letter lands.

All score, voice and foley came from original OpenAI Sound generations for Highwire Post. The production workflow kept the WAV masters and their continuation data outside the repository. FFmpeg trimmed, faded, leveled and encoded the selected takes. The player downloads only the finished assets. There is no synthesis at play time.

## Music

| Selection | In the game or film | Working length | Recording |
| --- | --- | ---: | --- |
| The Postmaster’s Desk | Title, route atlas and the sorting room | 60.38 s | [ink.mp3](../site/audio/ink.mp3) |
| Ribbon of Sky | Daylight routes and the first few deliveries | 81.94 s | [ribbon.mp3](../site/audio/ribbon.mp3) |
| Seven Strands | The Night Mail, the sea crossing and Express | 91.97 s | [braid.mp3](../site/audio/braid.mp3) |
| First Class at Sundown | Original score for the trailer | 45.00 s | [sundown.mp3](../site/audio/sundown.mp3) |

The menu waltz opens out into the faster mandolin and flute piece on the first run. The rescue tune trades that lightness for a low string pulse. The film has its own score and a separate stereo mix.

## Postmaster Nell

The Sound Voicecaster library supplied the voice. Presets were auditioned with `list_voices` and `get_voice`, then the selected preset was extended with `extend_audio` for three groups of original lines. The dry, wry delivery belongs to a fictional postmaster. No voice from an actor or public figure was supplied. The spoken lines were cut from the finished takes, listened to, high-pass filtered at 74 Hz and individually leveled for the game.

The [caption table](../site/play/captions.js) is also the game's dialogue manifest. The [English trailer captions](../site/media/trailer.vtt) follow the timing of eight of the lines below, edited into a first-person narration by Nell. The first clip is also the standalone sound bite.

| Clip | Exact transcript |
| --- | --- |
| [First rule](../site/media/nell.mp3) | First rule of the mountain post. Always let go before the mountain. |
| [Line](../site/audio/line.mp3) | Look at that. A working mail line, and hardly a dent in you. |
| [Spring](../site/audio/spring.mp3) | A spring for your spool. Mind the chimneys. |
| [Goat](../site/audio/goat.mp3) | The first passenger was a goat. Paid in full. |
| [Return](../site/audio/return.mp3) | Another letter back. That’s odd. |
| [Salt](../site/audio/salt.mp3) | Is that salt on the envelope? |
| [Sister](../site/audio/sister.mp3) | These are my letters. I’ve written to my sister every day. |
| [Gone](../site/audio/gone.mp3) | The whole town’s drifted out to sea. And she’s still up there. |
| [Braid](../site/audio/twist.mp3) | Braid the lines together. All seven of them. |
| [Reply](../site/audio/reply.mp3) | Please, take her my reply. |
| [Home](../site/audio/wrote.mp3) | She wrote back? Oh, let me sit down. |
| [Express](../site/audio/busy.mp3) | Express post is open. Do try to look busy. |

## The effects reel

[gear.mp3](../site/audio/gear.mp3) contains twenty isolated sounds with silence between cuts. The brass reel yielded the clips, clasp, silk flick, ratchet, wire, grind, flutter and seal. The sorting room yielded the two bells, three foot contacts, paper, wings and chimes. The remaining four are wind and movement through it. [cues.js](../site/play/cues.js) records each offset and length in seconds.

[The Web Audio mixer](../site/play/sound.js) keeps separate gains for music, effects and speech. It ducks music and foreground sounds under Nell and compresses the combined output. Captions advance independently of the audio device. Some browsers require a click, key or tap before allowing sound from a controller-only session.

## Production directions

These are the descriptive directions for the selected Sound takes. Timings in the directions are musical intentions. The table above lists the lengths used in the edit. The lines in the transcript supplied the text for the speech extensions.

### Ribbon of Sky

> Original instrumental adventure video game score titled Ribbon of Sky. Intimate warm alpine folk chamber ensemble, lilting quick 6/8 at dotted-quarter 112 BPM, crisp close-miked plucked octave mandolin, pizzicato bass and rippling fingerpicked guitar in a bright modal major key, a high wooden flute with real breaths soaring in a nimble, memorable tune, answered by woody clarinet and supple bowed fiddle. A joyous downhill flight with a heart-rending swoop into the relative minor, opens out into an expansive joyful final dance. Natural, graceful, lively acoustic instruments, subtle hand percussion like bootsteps, spacious but clear stereo recording, beautiful production. Instrumental only. Steady rhythmic movement throughout, no introductory silence, return to opening chords and pulse for an invisible loop.

### The Postmaster’s Desk

> The Postmaster's Desk, entirely original acoustic alpine folk lullaby, instrumental game score, tender with wry wit. An even, unhurried 3/4 pulse about 102 beats a minute. A quiet little hand-plucked nylon guitar waltz, mellow mandolin harmonics and muted pizzicato bass, breathy wood flute and reedy clarinet take turns telling a very warm story, and an accordion playing soft sustained chords like sunset. The subtle pulse is steady and reassuring, no drums, no singers or vocals. Clear, natural sound with lovely delicate transients, like sitting next to the musicians at the kitchen table. Light melodic lifts, restrained dynamics. Begins immediately at full level and cycles back to the opening chords at the same pace and texture with a clean, gentle resolution on the last bar.

### Seven Strands

> Seven Strands, original tightly played instrumental chamber-folk action music for a dangerous, breathtaking final flight to sea in an alpine postal adventure. Rapid urgent driving six-eight at dotted quarter 124 bpm. Mandolin and nylon guitar tremolos, powerful staccato cello ostinato and restrained frame drum, dancing clarinet, a solitary wind-swept wooden flute. Begins in a restless minor key, lights up with layered string harmonies, then crests in a passionately hopeful, sky-wide soaring woodwind and fiddle duet. Opens straight into movement, urgency and stakes throughout. No voices or choir, all acoustic, tight polished studio clarity with expansive stereo depth. End with the opening pulse and harmony so it cycles naturally.

### First Class at Sundown

> First Class at Sundown, an original instrumental game trailer score, exactly 45 seconds with a triumphant composed ending. A handcrafted alpine folk chamber ensemble at a brisk 128 bpm in lilting 6/8. Intimate and playful, accelerates into a joyous swinging dance, drops to a moment of mystery, then surges up for a huge final leap. Bright acoustic plucked mandolin and guitar, woody clarinet, expressive soaring flute, fiddle and rich strings, crisp frame drum. Natural studio production with strong dynamics and spacious reverb, graceful in the middle to leave room for dialogue. No singing, no voices, no sound effects.

### Brass and silk

> A dry, crisp professional game sound effects reel, separated by silent gaps. Close-up foley of a handmade alp courier's gear. Several short distinct brass carabiner snaps, a whizzing silk line cast, a little ratcheting reel zip, a wooden pulley rolling fast over a taut cable, a metal runner scraping, a flutter of cloth and a satisfying postal handstamp. Each sound dies out to complete silence. No music, no talking, no room tone.

### The sorting room

> Clean foley and playable cues from a mountaintop post office, a collection of six independent isolated sounds with several silence gaps. No voices. Warm clear brass and wood. Bright sparkling bicycle bell ding. a lovely soft resonant brass bell twice. three quick boot landings on wood. a page of stiff paper quickly turning over. a soft flurry of pigeon wings. then a small tantalizing cascade of high metallic chimes. Completely silent between sounds.

### Wind

> Foley for a courier swinging through mountain air. Wide airy alpine wind gently whistling through suspended wires, isolated soft steady rushing and the hiss of breeze. Then distinct fast close whooshes of air rushing past your ears, with a little snap of a silken scarf. Clean and light, no buffeting microphone noise, no music or voices.

### Nell’s first rule

> One speaker addressing her courier, as in the reference recording. Speak conversationally in exactly the same voice throughout. A moment of ceremonious dignity before letting a little smile into the punch line. Clean dry studio voiceover.

### Uphill remarks

> Dry, clean close studio speech. A postmaster briefing her favorite alpine courier. Separate remarks, a beat of complete silence between each. Quick, clear and conversational. She masks a fond pride with the driest of jokes, then little flashes of surprise and curiosity.

### The offshore letters

> One single speaker, a postmaster revealing a long kept secret to her most trusted courier. Keep the same voice and presence as the reference from the first syllable. Speak clearly, with quiet conviction, then a catch in the throat, a tremulous little breath of joy at the news and a smile at the last line. Short, separate thoughts with clean pauses. Dry close studio speech.
