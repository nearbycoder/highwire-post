# How the mountain post works

This page includes the last delivery.

## Three objects and one clock

The package in [post](../post/) compiles to a self-contained WebAssembly module with no imports. The browser reads its C-layout structs through typed arrays. [layout.blood](../post/layout.blood) is the source of truth for alignment and sizes. [The layout generator](../scripts/layout.mjs) writes the offsets, vector lengths and exported constants used by [sim.js](../site/play/sim.js). At boot, the host allocates three disjoint blocks once in the module's linear memory.

| Block | Owns |
| --- | --- |
| `Ledger` | Paid lines, cable profiles, marks, best times, fares, depot levels, tools, seal history, current weave, first rescue and the reply |
| `Flight` | Position and velocity, wind, silk constraint, contact state, checkpoint, penalties, collected items, timed objectives and one-tick events |
| `Course` | The actual pieces laid out for this dispatch, including moving anchors, roofs, rails, bells, gusts, lifts and stations |

`hp_start` checks route access and builds a course. `hp_step` consumes a three-bit mask for Cast, Kick and Reel and advances the simulation by **1/120 second**. It returns event flags to drive sound, animation, the dial and input hints. A step can ring a bell and collect a stamp together. Scoring and payment happen once on arrival. `hp_dock` brakes the courier on the platform after the watch stops.

[The frame loop](../site/play/start.js) accumulates elapsed time. Classic eases up from 64% during the first few seconds of the first line. Breeze advances at 74% and Guided at 82%. The integrator always uses the same step. Low power limits painting to 30 fps. Fares advance on a separate wall clock, so slower play never slows the postal service.

## Swing feel

The courier's shoulder is the constrained point. Coordinates increase to the right and down the grade. The slope falls eight pixels per hundred horizontally.

1. **Find a ring.** [Silk](../post/silk.blood) keeps trying while Cast is held. It scores candidates by reach, forward distance and height. Choosing Reel favors the upper fork. A rising courier can pass an early catch. The opening line and a fast fall each get extra reach.
2. **Take up slack.** Resolve velocity relative to the moving pivot and project onto the tangent. A little compliance redirects some radial speed. A return spring shortens very long catches gradually.
3. **Swing.** Project gravity and local wind onto that tangent. Add damping, a single timed pump and work from the reel. Shortening the line scales tangential speed by old length divided by new length, subject to the speed limit. Rotate the unit direction by the resulting angular increment and normalize it. The height function that moves the pivot also positions it on screen.
4. **Let go.** Keep the velocity, including vertical motion inherited from the pivot. The gold window rewards a rising release, with the largest boost near its center. A high ring and a good pump help. The brief recast delay keeps the player from grabbing the ring they just left.
5. **Find a landing.** [Flight](../post/flight.blood) tests the previous and current foot positions against the sloping surface. A rail converts part of the impact into forward speed. Kick is buffered for 190 ms and an edge gives 119 ms of grace. A miss adds two seconds and returns Pip to the last post. The watch waits for input there.

The browser handles simultaneous buttons, pointer capture, changing mouse chords, controller polling and a short press latch in [input.js](../site/play/input.js). Guided holds the same physical constraint and picks its own pump and release. Low bells and high gates call for different timing. The [website practice post](../site/practice.js) also instantiates the shipped module.

## Towns, switches and fares

[The course score](../post/routes.blood) orders authored spans of 2,240 world pixels. Reused structures have different elevations, wind, neighbors and objectives. The two roads to Blueglass can be completed in either order. Returned letters advance by the number of new deliveries, so the story reads in sequence on both roads.

| Line | Destination | Spans | Town favor |
| --- | --- | ---: | --- |
| The Baker’s Mile | Bellwether | 4 | Chain three perfect releases |
| Trestle Run | Millturn | 6 | Grind for 1.2 seconds in total |
| Window Boxes | Pinyon | 6 | Ring two brass bells |
| Chime Steps | Blueglass | 7 | Pump five swings |
| The Frost Line | Blueglass | 7 | Pass three midpoints high |
| The Night Mail | Lamplight | 8 | Find two red stamps |
| Salt in the Post | Gull Point | 9 | Chain seven perfect releases |
| The Long Reply | Highwater | 14 | Tie every span without a fall |

[Service](../post/service.blood) records a high or low crossing at each midpoint. The first delivery fixes that profile in the ledger. Replay it and the cable follows those heights. Carriages pass every 1,680 pixels. Press Reel alone to board a nearby carriage or the one waiting at the start of a served inland route. The first fare powers blue lifts on later runs.

A new cable pays a stamp every 19 to 33 seconds, depending on the route. Stamps also come from red marks, clean releases, delivery stars, first runs, favors and contracts. The first spring is free. The other five global tools cost 10, 15, 18, 24 and 30 stamps. All eight deliveries are possible with the spring alone.

Each [depot](../post/depot.blood) has its own four levels. The second coach doubles fares. Flywheels speed launches on that route and supply the corresponding pair of spans in the rescue. A signal lamp catches the first fall. Crown service adds starting speed, stronger bells and shorter fare intervals. The first two levels cost only stamps. The last two require one and two different local Express seals respectively. Together, all 32 levels cost 3,560 stamps.

## The Long Reply

The player picks an order for the seven earned spools. Each contributes two spans. The game samples eight points across its actual cable profile. The samples set the heights of traveling anchors, and the source route and phase set the winds. The courier must hold a ring for at least 70 ms and let go in **every** span to secure a knot. Skipping one costs a return to the previous relay. Finishing the flight and handing over the letter are separate saved events.

The ledger keeps a copy of the first successful braid. Reweaving for a speed run can change the course without rewriting the [printable postcard](../site/play/postcard.js). The card combines that order with each line's recorded profile, best regular times and current Express seals. It is rendered entirely on device.

## After the reply

- **Rush** adds a headwind on the lower road, tightens the perfect window and asks for a clean run within a faster par.
- **Night bells** puts the bells low, adds rails, moves some rings and reverses the inland sequence of spans. Ring at least half the bells.
- **Sky mail** adds updrafts and high anchors. Cross at least three quarters of the midpoint gates at a height of 155 pixels or more above the grade.

The first seal for each of the 24 contracts adds 56 stamps. Repeat victories pay a smaller bonus that grows with the local depot. Every job has its own record and optional ghost.

## Save boundaries

[Archive](../site/play/archive.js) stores validated fields and options in `nearby.highwire-post.v1`. A reload rebuilds the course and places Pip at a relay. It preserves time and penalties and discards the old live hook, input state and transient contacts. Ghosts use separate `.trail.<route>.<job>` entries. The atlas uses `nearby.highwire-post.atlas.v1`. Its reward changes appearance only.

A paused or background tab stops flight. On return, the simulation applies up to 240 seconds of missed fares. Before writing, a page checks that the saved book still matches its last copy. If a second tab has updated it, the old page offers to load the current book. When browser storage is unavailable the active game remains playable in memory.
