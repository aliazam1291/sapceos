# CLAUDE.md: Portfolio Website

> **Direction: the rings (2027-01-01, in review on `claude/aceternity-home`).
> This section is the authority; everything below it that disagrees is older.**
> Ali sent uberdesigner.ai's "marlen portfolio" and said "I want my website
> like the first website". It is a paid template: the idea is followed, none of
> its code, files or copy is used.

- **Home opens from above:** four curved rings of work round "I'm Ali. Bring me
  the mess." Scrolling brings the camera down in a curve until it stands inside
  them with Ali standing there, then lifts it ring by ring: Products, Case
  studies, Free tools, Design. `components/play/RingsScene.tsx` (camera, panels,
  ground), `RingsPlay.tsx` (words, ring buttons, the open piece, "All work").
- **What hangs there** is `content/rings.ts`, nine real pieces a ring, all from
  existing content. Work with no picture of its own gets a poster (2027-01-02:
  a title and one bold drawing of the idea, in blue, white, navy or orange),
  drawn by `tools/posters.mjs` into `public/covers/`, then baked for the rings
  by `tools/ring-textures.mjs`. No stock photos, no cropped screenshots, and
  neighbours on a ring never share a colour. The same posters head the inner
  pages, the tool cards and the home page's writing. No maps or logistics.
- **Header:** goes on the way down, comes back on the way up; on a phone
  the links are a bar at the bottom and a full-screen menu. What else sticks to the top uses
  `var(--header)`. On a phone rows of signs and billboards swipe (`swipe()`
  in `stops.module.scss`) instead of stacking a screen each.
- **Interaction:** drag a ring to spin it, hover lights a piece and dims the
  rest, click opens it (arrow keys, Esc), pointing at Ali lifts his visor.
- **Look, whole site:** blue-black `#060810`, white, one electric blue
  (`--signal` fill, `--accent` text). Geist, with Instrument Serif italic for a
  word or two in the headline only.
- **Ali in 3D** ("my modal looks too bad", 2027-01-02): the figure IS his own
  character art, never a generated or modelled body. Earlier tries projected the
  art on a generated mesh, with a painted beard and added glasses; he turned every
  one down. `tools/figure/relief.py` lays the sharp bust
  (`public/images/ali-astronaut.webp`) over the full-length picture drawn from it
  (`source/full.png`), makes the same man with his visor down (`ali-masked.webp`),
  and writes how far forward each point stands. `components/play/figure.ts` pushes
  the sheet out to that depth, so it turns and lights like a solid. It is a front
  only: never turn him past `TURN`, never show his back. He arrives with his visor
  down and it opens; a click shuts it. Shoulders are drawn a little broader and
  hips narrower ("i am a man looks like girl"). `still.mjs` takes the fallback
  picture. `<Ali>` puts him on a page; in the rings he rides a lit pad.
  His photographs were a guide only; none is used or stored.
- **The game at /fly** ("an interactive top gun kinda game for my entire
  portfolio", "fighter jets and a story like Tony Stark's Jarvis", 2027-01-02):
  twelve orange jets in four waves (`content/flight.ts`, the first three panels of
  each ring), then one big tangle that straightens into a ring you fly through.
  The co-pilot is Juno (`content/juno.ts`): our own name and words, never a film's.
  `components/fly`: `FlyPlay` is the story, the screen and the sound switch;
  `FlyScene` the flying; `jet.ts`, `sky.ts` and `sound.ts` make everything in code,
  with no files to load. Nobody can lose. Sound and her voice (the browser's own)
  are asked for first. Without 3D or with reduced motion the work is a list on the
  same page. Phones drag to steer and fire by themselves.
- **Real, not glassy** ("better render real and navbar", 2027-01-02): the jet is
  satin grey paint with wear, panel gaps, missiles, petals and baked shade
  (`shade()` in `jet.ts`); the clouds are a landscape each pixel walks along
  (`sky.ts`). One sun, `SUN`, lights both. Keep the dusk dark enough for white
  words. The header is one floating dark pane, without blur (it would redraw the
  3D under it); a page that opens on a scene marks it `data-scene` and the header
  floats over it.
- **The car is gone** ("why is the car design still there, I told aircraft game",
  2027-01-02): the whole site flies. No road, car or road signs, in pictures or words.
- **Four messes, sorted** (`SkyPlay`, `SkyScene`): each project is an orange tangle
  ahead of the game's jet. "Sort it", or a click on the tangle, pulls it into a
  ring; the jet flies through and the result is shown. The first sorts itself
  after 5 s. The same results stand below as plain text, and need no script.
- **One world on every page:** `PageHeader scene="products|cases|tools|design"`
  opens the page with that ring seen from inside (`HeaderRing`, CSS 3D, drag to
  spin), blue floor light and the last word in Instrument Serif. `ali`
  stands him in it: about, hire, contact, 404 and the end of home.
  Single articles, projects and tools keep their own picture. Buttons are pills.
- **Continuous** ("the website should feel continuous"): `FlightLine` flies the jet
  (`jet-top.webp`, from `tools/jet-top.mjs`) down the home page with its vapour
  behind it. It plots itself from each section's top padding, so a section inside
  `<FlightLine>` needs that gap (or a `data-stop` child) to cross in. `Stops.tsx`
  is type, hairlines and pictures on the night sky: no boxes. `NextStop` (layout)
  ends every other page with the same jet, pointing at the next page on one route.
- **3D contract:** `usePlay` mounts a scene when idle and near, never for
  reduced motion, data saver or software rendering. The page then keeps a
  still and its normal height. `tools/play-stills.mjs` retakes the stills.
- **Free tools** live in `content/tools.ts` with a component in
  `components/tools/` registered in `ToolMount`. They run in the browser, no sign-up.
- **`/play`** keeps the other interactive pieces (black hole, design tunnel,
  fax, ace card, 3D logos); `/galaxy` is linked from it.

## Home page: Aceternity (2027-01-01, in review)

Ali turned down the flat yellow home page and a rope version of it ("I don't
like the design at all, use prompt-to-3D tools, Aceternity"). On this branch
`/` is black and built from Aceternity UI's free components, copied into
`components/ui-ace/` and edited there: 3D Marquee (his design work, behind the
headline), Spotlight, 3D Card, Container Scroll, Timeline, Lamp. Tailwind
exists for those files and `app/page.tsx` only (`ui-ace/tailwind.css`, no
preflight). The rest of the site still follows the section below until he
approves this look.

"Make it better, interactive 3D" (2027-01-01): the first screen is a real scene
(`components/play/HeroScene.tsx`), his work on a laptop, a phone and slabs that
can be grabbed, thrown, and clicked to come closer. The switch changes the
light. The four project cards with one object each are gone; see "Four messes" above. The marquee moved down to Design work. Everything is modelled in code;
nothing is downloaded. Stills in `public/play/` show first, and stay for
reduced motion, data saver, no script or no graphics chip. After changing an
object, its place or the lights, run `node tools/play-stills.mjs <url>`.
Models made from prompts still wait for his sign-in to a generator.

## The concept

**One sentence.** You give Ali a problem; he shows you what he did about one
like it. The home page opens on four problems in plain words. Pick one and
the answer (what he did, the number, the story) is beside it.

**Rules.**
- *Plain words everywhere.* Projects, Design work, Experience, Writing,
  Contact. No theme names, no callsigns, no jokes in the controls. If a
  heading needs explaining, change the heading.
- *Two colours.* Ink `#171612` on white, and yellow `#ffd60a` as a FILL only
  (header band, next-step band, selected chart area). Never yellow text on
  white. Colour in the pictures is the work's own.
- *One typeface*, Schibsted Grotesk. No monospace labels, no small-caps
  eyebrows above headings, no letter-spaced captions.
- *No cards, no shadows, no rounded corners.* Rows with a hairline, or a
  picture with words under it.
- *Nothing animates in*, no scroll effects, no sound, no cursor, no launch
  screen. Content is there at first paint.
- *Show pictures of work or nothing.* A project without a real screenshot has
  no cover; drawn placeholder covers were removed.
- *Every number is on file.* `src/content/problems.ts` words the home page;
  `tests/unit/problems.test.ts` checks its numbers against the case studies.

**Where things are.** Tokens `src/styles/vars.scss`; mixins `tokens.scss`;
shared pieces `components/ui.tsx` (PageHeader, SectionHead, Section, Readout,
NextStep, Pager, ButtonLink); one picture component `Figure`; one gallery
`WorkGallery`; home `ProblemBoard`. Addresses did not change.

**The 3D map** survives at `/galaxy` only, linked from the footer. It keeps
its old dark tokens inside `galaxyPage.module.scss`; `components/space/*` is
used by nothing else, so three.js never loads on another page.

**Tools.** `tools/seo-uat.mjs`, `console-uat.mjs`, `mobile-uat.mjs` and
`lighthouse-uat.mjs` still apply. The ship, galaxy, launch-screen and scroll
harnesses measure things that no longer exist.

---

## Places, skies, journey, Juno, covers (2027-01-02)

Keep `WORKLOG.md` up to date after each piece of work: plain words, newest first.

- **Places.** `content/places.ts` (14 pages, lat/long). `world/Globe.tsx` draws them; `world/WorldMap.tsx` is the one menu, a `<dialog aria-label="Menu">` opened by the header's Map/Menu button; the globe is mounted only while it is open. The labels are real links and are all there is without WebGL or with reduced motion. `lib/seen.ts` keeps the seen places in localStorage; all seen makes the jet gold. A new main page needs an entry here.
- **Skies.** `content/skies.ts` holds the eight; `PageHeader sky="..."` shows the photo (`public/skies`, `tools/skies.mjs`) and then `world/LiveSkyScene.tsx` flies it live. Change a sky: rerun the tool, or the picture jumps when the live one arrives.
- **Speed.** `fly/SkyDome.tsx` draws the clouds small and stretches them; `world/Mountains.tsx` paints the mountains once and slides the picture. No `mask-image` or `filter` on the turning ring (`HeaderRing`): with them off, and the clouds cheaper, Writing went from 20 to 56 fps. Look at what else is using the graphics chip before trusting an fps number.
- **Covers are a dark stage.** `components/covers/parts.ts`: each colour is a material (white porcelain, blue and orange metal, sky glass, navy/ink chrome), strips of light to reflect, a mirror floor, one coloured glow behind. Never back to matte objects on a flat bright ground (Ali, 2027-01-02: "make these look better"). `SAMPLES=16` for a quick look, 44 to keep; then `node tools/ring-textures.mjs` and, with the production server up, `tools/play-stills.mjs`.
- **Journey.** `JOURNEY.md` is parsed by `content/journey.ts` into the home page's stops (`play/SkyScene.tsx`). Facts from PROFILE.md.
- **Juno.** No model, no key, nothing leaves the browser. `content/juno-things.ts` (server only) turns the content files into things she knows by name, served once as `/juno.json`; `content/juno-brain.ts` holds the answers about Ali and reads a question (`ask`: small talk, go somewhere, a named thing, follow-up, skill, closest answer). Spelling is corrected only when the words as typed find nothing. She never guesses: below the bar it is `lost()`. Add a wrong question to `tests/unit/juno.test.ts` before fixing it.
- **Header (2027-01-03).** Five links, Search, Map, Résumé. `SiteHeader` also renders the phone's bottom bar (outside `<header>`, whose transform would trap a fixed child); `body:has(> .thumb)` pads the page end. Anything fixed to the bottom on a phone must clear 66px.
- **Feel (`components/Feel.tsx`).** One listener: `data-tilt` on a picture, `data-pull` on a row of buttons. Mouse only, off for reduced motion.
- **Live covers (2027-01-03, "we need interactive 3d").** Every cover that heads a page, the rings' window and the home page's results are the real set, not a picture of it: `components/covers/live.ts` (plain three.js, no R3F) spins it, lifts and throws pieces, takes it apart. `<LiveCover src="/covers/<id>.webp">`, or `<Figure live>`. It starts as the still and keeps it without 3D or with reduced motion. It draws only while something moves. Live sets use fewer facets and no see-through glass (`forLive()` in `parts.ts`). What they reflect is baked by `tools/cover-rooms.mjs`: blurring it in the browser froze the page 1.3 s. Lists keep the still: one canvas for each card would be too many.
- **The mess that sorts itself (2027-01-03, "more interactive section like top 1% design work").** "How I sort one out" on the home page is one pinned scene: the same 240 pieces are a heap, a plan, a product, then 48 against 192, which really is 4×. `components/covers/sort.ts` holds the shapes and the motion (`tests/unit/covers.test.ts` keeps the count honest), `play/SortMess.tsx` the words. Scroll moves it, a pointer pushes through it, a click or "Mess it up" scatters it. Without 3D it is the plain list. The picture is fitted to the gap between the title and the words, measured, not guessed. Two traps: `setViewOffset` also sets the proportions, and a mirror sees an off-centre picture from the wrong side (`ground()` swaps it).
- **`film.ts`** is the dark room both the covers and the mess stand in. Its finish is drawn to the screen, so it must be compiled with the screen as the target; the wrong one cost half a second on first use. `FlightLine` works its route out itself for the same reason: `getPointAtLength` took 0.4 s on a page this tall.
- **Covers.** `components/covers/scenes.ts` is one 3D set per picture, `parts.ts` the materials, `tools/covers3d/studio.ts` the lights; `node tools/covers3d.mjs [id]` writes `public/covers` and `public/share` (link previews, `shareImage()` in seo.ts), then `node tools/ring-textures.mjs`. A new guide or tool needs a row in scenes.ts. Numbers on a cover must already be on the site.
- `slab` and `slab-row` in tokens.scss are the inner pages' panels. A module that uses them must `@use` tokens, or every page is a 500.

# History: SPACE OS (superseded 2026-12-31)

## Theme direction — The Journey

**One sentence.** The site is a flight through Ali's work: you board at the
galaxy, a ship travels with you page to page, and everything you meet is a
*thing in space* — a world, a hologram, a drone, a robot — never a card.

**The world has four kinds of object, and each means one thing.**

| Object | Means | Where | Component |
|---|---|---|---|
| **World** (photoreal planet) | a destination — one of the five featured missions | the galaxy flight | `StarSystemNode`, `planetShader.ts` |
| **Hologram** (emitter → cone → projected plate) | a **project** — its interface, projected | `/missions` rows, `/lab`, home Hangar, every mission report's hero, `/missions` and `/lab` headers | `Hologram` |
| **Drone** (quadcopter with a slung load) | a **case study**, carried in | `/field-notes`, home Drone bay, every note's header | `Drone` |
| **Robot** (K-7) | the guide — reads what you hover, types it out | Hangar, Lab | `RobotGuide` |
| **Pad** (wireframe rings, shadow-catching floor) | ground — where the ship starts and ends | launch screen, Touchdown | `Pad` |

Plus two characters that are not objects: **the ship** (`ShipModel`, one
model — flies lead in the galaxy as `Starship`, travels with the reader as
`Companion`, lights the page beneath it) and **the visitor** (the saucer at
the open channel; the one joke; keep it the only one).

**Rules that follow.**
- *Projects are holograms. Case studies are drones.* Do not swap them and do
  not put a thumbnail or a card back where either belongs.
- *No card containers around objects.* A projector stands on a floor line; a
  drone hangs in the air; text sits beneath. Panels are for text-only
  content (rows, tables, forms).
- *Photoreal worlds and ships; wireframe instruments.* Planets and the ship
  get PBR, shadows, tone-mapping. Instruments (telemetry, loop, forms) stay
  wireframe emerald. Nothing in between.
- *Depth comes from the lens and from occluders*, never from tricks inside
  object shaders: `Cinematic.tsx` (bloom, DoF on the subject), rocks,
  nebula, shooting stars.
- *Motion is earned by the reader.* Sequences (drones landing one by one,
  the robot arriving and typing) trigger when the reader is actually there
  (`ArrivalGate`, confirmed 350ms later) and run on a clock, not the
  scrollbar — so a fast scroller still sees them.
- *The ship answers the reader.* Its station sweeps with scroll progress,
  it dips with scroll direction, banks into turns, rolls on a flick, lunges
  on navigation; the star field leans against it. Nothing else may claim
  "the ship" — it is one object.
- *The ship is the hero object* (2026-09-16). It flies a **flight plan** —
  waypoints by scroll progress in `Companion.tsx` (`HOME_PLAN`,
  `PAGE_PLAN`), plotted into the airspace each section leaves free — and
  the sections arrive around it. In the galaxy, `Starship` aims its nose
  at the beat's subject (`cameraFocus.target`) and sits large, low-left.
  Keep the plan when sections move: a waypoint over copy is a bug.
  `PAGE_PLAN`'s waypoints are fixed **screen fractions**, so they land in
  the same relative spot on every device — on a short mobile viewport
  that put the rest position (p=0, p=1) at 80% down the first screen and
  the sweep waypoint (p=0.5) at vertical centre, both landing on live
  text on every secondary page (`/about`, `/contact`, `/mission-history`,
  `/decisions`, found 2026-09-18). A single mobile text column runs
  nearly edge to edge, so there is no interior spot free of copy — fixed
  with `PAGE_PLAN_COARSE`, selected below 768px width (`narrow` state,
  not `coarse`/touch — a narrow desktop window has the same problem): the
  ship stays parked top-right beside the heading all the way down the
  page, pushed past where the text wraps rather than over it. Check with
  `tools/ship-plan-uat.mjs` (rest position, every secondary page) and
  `tools/ship-midscroll-uat.mjs` (p≈0.5, the sweep waypoint) before
  touching either plan.
- *The ship flies calm* (2026-09-16, after the dzinr reference). The plan
  is a Catmull-Rom spline, damped hard (progress 1.6, position 2.4): no
  pitch flip on scroll reversal, no barrel roll, small bank/heading gains.
  It never crosses copy: full-width object sections (Hangar, Drone bay)
  get a small, high, distant pass; text sections hold the top-right beside
  the heading; the footer parks it in the empty air right of the columns,
  above the horizon. Check a route change with `tools/seq-uat.mjs` +
  `tools/sheet-uat.mjs` (a contact sheet of the ship mid-scroll).
- *The reference's one move* — dzinrstudio.com: giant calm type, heavy
  slow motion, and a showreel that starts as a framed card and opens to
  full bleed as you scroll. Ours is the black hole: `Singularity` arrives
  inset in the shell with rounded corners and opens to full bleed on
  `animation-timeline: view()` (clip-path, so free). One such moment per
  page; do not make every section expand.
- *The footer horizon is straight.* `HorizonScene` flattens the far rows
  (`horizon` smoothstep on z) so the terrain crests stay near and the far
  edge is one level line; the mask starts at 34%. A wandering crest at
  the far edge read as a misaligned graphic.
- *Less page, more sky* (2026-09-16). Ali: make the stars visible, cut
  the content like the reference, let the ship and the sections work
  together. Then, the same day: "text is occupying too much space" —
  the type scale was cut to caption size (`vars.scss` `--type-massive`
  caps at 3.4rem / 4.2rem wide; section titles use `--type-large`, ≤22ch;
  page titles `--type-massive`, ≤20ch; ledes ~1rem, ≤40ch). Text names
  the place from a corner; the object has the frame. Do not scale type
  back up for drama — add an object instead. `DeepSpace` runs 1500 stars
  at full level with a longer bright tail — the page is the sky, not a
  black wall with specks. The ship's lamp (`Companion` `.light`) is wide
  and warm so it visibly lights whatever it passes. The flight plan is
  measured against the sections (`tools/sections-uat.mjs` prints each
  section's scroll range) and the operator statement is the ship's hero
  beat: s 1.5, the sentence a caption in the lower left. `InteractiveGalaxy` drops the
  flight flag when its canvas leaves the screen, so the companion is never
  hidden in the hangar.
- *The launch sequence* (`BootScreen`): first visit of a session. The
  scene IS the screen (2026-09-17): `BootShip` full-bleed — the ship on
  the lit platform, front three-quarter, masts, fog, a vignette and corner
  brackets — with the HUD in the corners (mark top-left, "Pad 01 ·
  pre-flight / cleared for launch" top-right, the log bottom-left, the
  hold bottom-right). Never a framed canvas in the middle of a black
  screen. Boot log tied to real
  readiness (`space:ready` from the galaxy's first frame), HOLD TO LAUNCH
  fills on a wall clock and throttles the engines; at full the ship lifts
  off and `space:warp` fires. Harnesses set `sessionStorage
  space-os:booted` to skip it.
- *Touchdown* (2026-09-16, `Landing` + `LandingScene`): the home page ends
  with the ship landing on a pad — descent on a clock from arrival, flare,
  settle, real shadow — and then its parts introduce the operator
  (`shipParts.ts`: nose = discovery, canopy = the person, canards = the
  PRD, wing = the stack, engines = shipped, fins = the loop; every line a
  PROFILE.md fact). Markers are HTML projected from the airframe each
  frame; the walkaround cycles itself, hover/tap picks a part. While the
  section is in view `shipState.landed` is raised and `Companion` hides:
  one ship, now on the ground. The CTA lives on the pad; there is no
  separate closing block. Later the same day: gear comes down through the
  descent (`ShipModel.setGear`), a dust ring fires on contact, fog and a
  ground grid make it a place; DISMANTLE (button, or click the ship) is an
  exploded view — `ShipModel.setExplode` slides every part along
  `EXPLODE`, markers ride their parts, every part wears a tag and the
  active one opens; the **loadout** (profile `skills`, the tools) sits
  under the stage and lights the group the speaking part stands for.
  `Landing` is reusable (`label`, `section`) and is also the airframe
  section on `/about`. Check with `tools/landing-uat.mjs`,
  `tools/parts-uat.mjs`, `tools/dismantle-uat.mjs`.
  The stage is an instrument (2026-09-16, late): bordered, corner
  brackets, caption bottom-left (label, one line, a phase readout — on
  approach / gear down / on the pad / dismantled), the part index top-right
  (the one corner the airframe never reaches), the HUD strip along the
  bottom (index, ticks, DISMANTLE), the loadout as three bordered columns
  beneath. The ship sits right of centre (`_look.x −0.3`) so the caption
  owns the left; engines shut down within a second of contact
  (`ShipModel` hides plumes below thrust 0.02).
- *The pad is a platform* (2026-09-16, late). `Pad` is a raised gunmetal
  deck (PBR, chamfered), a recessed emerald inset ring, a chase of sixteen
  rim beacons (every fourth amber), wireframe apron markings on top, three
  floodlight masts kept out of the camera's quadrant (`masts={false}` on
  the launch screen), on a matte ground that takes the shadow. The ship
  stands on its gear (`REST_Y = 0.14 × scale`); the boot ship raises its
  gear as it climbs.
- *The black hole is interactive and has the ship* (2026-09-16, late).
  `SingularityScene`: drag orbits the camera (`uOrbit`, persistent), a
  hold dives toward the horizon (`uDist` 46 → 22, released it throws you
  back); the copy carries the hint "Drag to orbit · Hold to dive". A
  second transparent Canvas over the marcher flies `ShipModel` round the
  mass on scroll progress through the section (`orbitAt`: near pass low in
  front of the disc, far pass high over the lensed far side, lit by an
  amber point at the hole; a dive pulls the orbit in). While the hole is
  on screen `shipState.captured` is raised and the companion hides — the
  hole has the ship. Check with `tools/hole-uat.mjs` (wait for the
  section's canvas first: dev compiles the chunk lazily).
- *Sections are continuous* (2026-09-17). Ali: "all these sections should
  look continuous". No hairline rules between scenes; a scene's canvas
  clears to the page ground (`#060606`) and its bottom is masked into the
  sky (`MissionFlight` `.field` mask, 68% → transparent) so the next
  section rises out of the same star field. When adding a scene: clear to
  the ground, mask the edge, no border.
- *Success data* (2026-09-17). `Mission.results` are measured numbers
  transcribed from PROFILE.md (Vahan Shakti 200,000+ users, Intouch
  10,000+ / 50,000 headroom, Locate 20,000+, GeoRTD 30,000+, Play Store
  listings); `Mission.measure` is what WILL be measured where nothing is
  yet (the three active missions, and the shipped ones with no public
  metric). The report page renders a Results strip after the manifest:
  big numbers when measured, a checklist with empty ticks when pending.
  PROFILE.md line 49 stands: never estimate an outcome.
- *Every page's objects fly* (2026-09-16, late): the global `.flies`
  utility (globals.scss; `data-flight="left|right"` banks in from a side,
  `--lag` staggers) is on `/missions` rows, `/field-notes` rows and
  `/lab` projector cells; K-7 now works the `/missions` deck too
  (`data-bay` on `MissionRow`). New object rows: add `flies`, nothing
  else.
- *Objects move with the scroll* (2026-09-16). Hangar projectors rise in
  and lift away, drone-bay slots bank in and climb out — `animation-timeline:
  view()` on the `li`, reversible, staggered by column (`--lag`) — while the
  first-arrival timed sequences still run inside them. New object rows get
  the same pair (`*-in` on entry, `*-out` on exit); nothing sits still on
  the page while the ship flies past it.
- *Nose first* (2026-09-17). Ali: "the plane direction in the entire home
  page is not correct". `Companion` now aims its nose along its smoothed
  screen velocity (`setFromUnitVectors(−Z, aim)`), blended toward a
  resting three-quarter (`REST_AIM`) as it slows — down the page when the
  reader scrolls down, across when the plan crosses. `LandingScene` flies an
  approach (quadratic Bézier `P0→P1→P2`, nose along the path, a flare that
  grows toward touchdown, the last quarter turning onto the parking
  heading) instead of dropping like a lift. Any new ship driver: orient
  from velocity, never from a fixed yaw.
- *Lag, measured* (2026-09-17, Intel UHD, the desktop app's browser pane,
  `tools`-style rAF probes run in-page). Findings, so nobody re-derives
  them: (1) 129 CSS animations ran at once, on and off screen — every
  hologram flicker, every rotor; `.flies`/`.objectRow` now carry
  `content-visibility: auto` so off-screen objects do no work at all, and
  `html[data-perf="low"]` stops the decorative loops. (2) A single
  non-composited infinite animation (the nav's 7px status dot) repainted
  its fixed layer every frame and cost ~15fps — every infinite loop now has
  `will-change: transform, opacity` (status dots, robot, saucer, drone
  bob/sway, hologram plate/sweep/cone). (3) `DeepSpace` drawing 1500
  sprites per frame cost ~250ms/s of main thread; the faint field is baked
  into five depth-band layers re-baked in rotation, only bright stars draw
  live, and the whole canvas idles at 10–15fps when nothing moves. (4)
  The companion's lamp was a full-viewport gradient repainted per frame —
  now a 720px disc on the compositor; grain is one viewport not four; the
  companion has no shadow pass and runs 30fps while scrolling unless high;
  the Singularity's layout read moved into its frame loop. Star count,
  ray-march steps, landing dpr/shadows all scale with `perf.level`.
  Result on that machine, production build: scrolling 13 → 23–30fps.
  Still not smooth there; the next lever is the 2D star canvas → a WebGL
  points layer, and fewer full-screen fixed layers. Measure before and
  after with the in-page probe (idle rAF rate at a scroll position; a 3s
  programmatic scroll), not by eye, and note that `next dev` numbers are
  ~30% worse than `next build`.
- *Palette*: black ground (`#060606`), emerald signal (`#3CDD9E`) for UI,
  warm amber for engines/core/planets. One primary accent event per screen.
- *Performance is a feature.* `src/lib/perf.ts` decides a level; DoF only
  on high; no `backdrop-filter` over live canvases; no animated filters;
  no blend modes on full-viewport layers. Every new WebGL layer must gate on
  visibility (`useSceneFrameloop`) or run on demand.

- *One mission, six legs* (2026-09-18). Ali: "the flow can be much
  greater". The home page is now briefed in order — **00 Board** (boot +
  the opener: pitch, "targeting product roles", one measured number, "Skip
  the flight") → **01 Flight** (the HUD's number counts up on arrival,
  `ScanReadout`; beats are paced one system at a time on a 900ms dwell so
  a flick still flies past every world) → **02 Deck** (Hangar) → **03
  Debrief** (`Singularity`: the measured numbers orbit the hole as bodies —
  `offset-path: ellipse()`, wider and slower with weight, dim on the far
  side; the ship threads the ring) → **04 Rules** (`RulesLeg`: three
  beacons from `/decisions` in compact mode, the ship's hero pass in the
  empty right half) → **05 Notes** (drones already holding high and dim
  before arrival — never an empty sky — then descending one by one) →
  **06 Touchdown** (the landed ship says the operator's sentence,
  `Landing statement`). The operator statement section was cut. The rail
  (`SectionGuide`) is the route: current leg, "Leg N / 06", a dashed line,
  a diamond marker riding it — every section on every page needs an `id`
  plus `data-section` or the rail skips it. The galaxy HUD is a readout
  (no fill, 300px, no premise/cover); the Starship's nose is on the world
  while a beat holds and along the path on a transit, never at the lens
  (`MIN_FORWARD`). Check with `tools/legs-uat.mjs`, `tools/nose-uat.mjs`,
  `tools/additions-uat.mjs`; re-plot `HOME_PLAN` from
  `tools/sections-uat.mjs` when a leg moves.
- *A leg holds the frame* (2026-09-18). Ali: "when we are scrolling
  things are not coming and the user misses things." Measured with
  `tools/reader-uat.mjs` (a human-paced scroll, shot on arrival and 3s
  later): the three middle legs were each shorter than a viewport
  (Debrief 612px, Rules 948, Notes 792), so a reader crossed all three in
  ~3s while their arrival sequences were still running. Not more
  sections — more frame per leg: Debrief is 100vh, Rules and Notes
  `min-height` a viewport. Arrival is front-loaded: the first comms
  line at 120ms (gap 1.1s), drones 0.55s apart and 1.3s down, `.flies`
  objects fully in by 26% of the viewport (was 42%), note copy readable
  at 0.72 before the drone lands. Two bugs found the same way: (1)
  `--lag` must be a **percentage** — a bare number invalidates the
  whole `animation-range` and both fly-in and fly-out run across the
  element's entire time on screen (Rule 01 was mid-fly-out on arrival);
  (2) `contain-intrinsic-size: auto 420px` on `.flies` is a guess, and
  three compact beacons over-reserved ~840px so the page jumped up under
  the reader — every `.flies` row now sets its own content-box minimum
  (beacon 260/150, MissionRow 655, NoteFlight 380, projectorCell 680).
  `tools/shift-uat.mjs` measures it: a page may grow below the fold,
  it must never shrink. Re-plot `HOME_PLAN` when a leg's height changes.
- *The galaxy flight is a flight* (2026-09-18/19). Ali: "when it moves
  in the galaxy it can be better." The camera used to lerp in a straight
  line with exponential damping (a spike, then a creep) and the ship was
  glued to a fixed lens offset — a sticker on a sliding galaxy. Now:
  `Starship` has four phases — **boarding** (at station on the overview,
  nose on the core, there before anything moves), **flight** (a transit
  is an arc on a clock, `InteractiveGalaxy` `TRANSIT` 1.6s, smoothstep,
  a `sin²` bump that swings out and climbs over the dust, alternating
  sides; the ship *leads* — an underdamped spring on the camera's own
  velocity pulls it ahead and toward the destination, then it rejoins
  station with a settle), **leaving** (the last 3.5% of the pin raises
  `flightLeaving` → it climbs out top-right and forward, full burn, to
  where the companion enters), **off**. `cameraFocus.ship` (not `on`,
  which is the lens state) is what the companion yields to, so boarding
  is one ship. Nose cone is `MIN_FORWARD` 0.72 (≈44°): at a beat change
  the subject snaps to the next world before the camera turns, and a
  wider cone pointed the ship broadside at the lens. A `sin` bump
  (steepest at the ends) did the same via velocity — hence `sin²`.
  Film it with `tools/transit-uat.mjs`; SwiftShader's screenshot
  latency (seconds) makes sub-second choreography unverifiable there —
  use the desktop app's browser pane for timing.
- *Secondary-page plans, by kind* (2026-09-19). One `PAGE_PLAN` parked
  the ship on a report's manifest cell at rest and on its navigation
  rail mid-page. Every page header leaves the air above its title free
  (figure right, title ~48% down), so all kinds rest there (`REST`);
  the middle is per kind — `report` (sweep low-left under the sticky
  rail), `deck` (missions, lab, field-notes, **about**: small high pass),
  `prose` (hold the right). `pagePlanFor(pathname)`. Checked with
  `VW=1440 VH=900 node tools/ship-plan-uat.mjs` / `ship-midscroll-uat.mjs`.
- *No number below zero* (2026-09-19). A rAF timestamp can precede the
  `performance.now()` taken when an effect ran; `ScanReadout` counted
  "-7,026+" on the HUD. Both counters clamp `t` at 0.
- *The rail needs every section named* (2026-09-19). `/about` read
  "Leg 03 / 03" with five sections still to come; `/mission-history` had
  no rail at all. Every `Section` with a head now has `id` +
  `data-section`. The active missions' Outcome rows no longer render the
  editorial `DRAFT` flag ("⚠ Needs input") to visitors — they say "in
  progress; nothing measured yet, so nothing claimed" and list what will
  be measured. `ClientGrid` seams moved onto the cells (an unfilled row
  showed the container's seam colour as a lit blank panel).
- *The voice* (2026-09-18). Ali: "I want humor in my content." The
  humour is mission control's, and it lives in the instruments — never
  in a fact. `content/voice.ts` holds every line (rules at the top: dry,
  one beat, never about a number, never undermines the operator; the 404
  page set the register — "Checked under the couch cushions of the
  router"). `Comms` is the layout for it: a two-line mono transcript
  with callsigns (CAPCOM / SHIP / PAD) and T+ stamps, the same instrument
  as the boot log and the 404 log, typed on arrival (intersection +
  350ms confirm). Placed: home beat 0 (top-right sky, in the `aside`
  the HUD docks into, `translateY(-26vh)` — the low-right is the
  companion's boarding station and the outer worlds), the Debrief copy,
  under the Rules and Notes heads, the Touchdown caption once landed (a
  different line when dismantled), and under every secondary page's
  header (`ui.pageComms`). Also: the footer's one visible line, one boot
  log beat, K-7's idles, the "Skip the flight" tooltip, the Hangar
  title, the results note. Adding a joke: put the line in `voice.ts`,
  give it a callsign, keep it to one beat. Do not add a second kind of
  humour (mascot, emoji, exclamation). Check with `tools/voice-uat.mjs`.
- *A PM's site, not just a ship* (2026-09-17). `/decisions` ("Flight
  rules": `Beacons`, seven calls each with its PROFILE.md evidence),
  `Mission.ownership` (I decided / I built / With the team — only where
  PROFILE.md speaks to it), `Transmissions` (references; renders nothing
  until `profile.references` has real quotes), `lookingFor` on the
  channel and the nav dot, the résumé on the pad and at the end of every
  report and `/about`. Nothing here is inferred; add content only from
  PROFILE.md.
- *Scores, measured* (2026-09-19). Ali: "increase the website scores".
  Lighthouse 13 on the production build (`tools/lighthouse-uat.mjs`,
  desktop + mobile, every route) before: performance 59-91 desktop /
  32-52 mobile, accessibility 93-97, best-practices and SEO 100. What the
  audits pointed at, and the rule each left behind:
  (1) **three.js was in the layout bundle** — `Companion` was the one
  scene imported statically (layout.tsx), so the 230 KiB three chunk was
  on the critical path of every route. `CompanionLoader` dynamic-imports
  it after `requestIdleCallback` and after the boot screen has cleared.
  Every scene stays behind `next/dynamic`; check with the "Is Three.js
  reachable from the first-paint bundle?" item below before adding one.
  (2) **The page title was the LCP and waited for GSAP** — SplitText
  painted the server-rendered h1, hid it, and raised it 1-2 s later on a
  throttled phone (LCP 5 s mobile on every secondary page). `PageHeader`
  now rises the title in CSS from the first frame (`.pageTitleInner`,
  one masked block); `TextReveal` stays for section titles, which are
  scrolled to. Never put a JS-gated reveal on anything above the fold.
  (3) **`data-reveal` waited for hydration** — in browsers with
  `animation-timeline: view()` it is now a CSS scroll-driven fade
  (globals.scss, `entry 0% → 40%`), so content on screen at first paint
  is simply visible; `MotionProvider`'s IntersectionObserver remains the
  fallback. (4) **One token failed every contrast audit** —
  `--text-tertiary` was #5a5a5a (2.9:1); it is #7f7f7f (5.1:1 on the
  ground, 4.6:1 on a raised panel) and `--text-secondary` moved to
  #9a9a9a to keep the step. (5) **Typed logs shifted layout** — the boot
  log and every `Comms` transcript mounted lines one at a time; all
  lines are laid out from the start and revealed with `visibility`
  (`data-shown`), CLS 0.05-0.19 → ≤0.005. (6) `aria-label` is
  prohibited on a bare span (Impact dots: `role="img"`); `Beacons`
  takes `headingLevel` so /decisions has no h1→h3 skip. (7) Header
  figures (`Hologram`/`Drone` `priority`) load eagerly — the header's
  own cover was the LCP on the index pages and arrived 1.2 s late lazily.
  (8) `experimental.inlineCss` was tried for the four render-blocking
  stylesheets (320-620 ms mobile) and REJECTED: Next serialises the
  inlined CSS into the RSC flight payload too, /missions went 29 → 119
  KiB gzipped and mobile FCP 1.2 → 4.5 s. Leave the stylesheets as links.
  (9) **Software WebGL** — `perf.ts` `detectSoftwareGL()` (one
  throwaway context, `UNMASKED_RENDERER`) forces level `low` when the
  rasteriser is SwiftShader/llvmpipe, which is what PageSpeed's servers
  run: the galaxy then draws on demand at 20 fps, 6000 points, dpr ≤1,
  90 rocks. (10) **The galaxy is paused behind the boot screen** —
  `html[data-booting]` (set by `BootScreen`, cleared the instant the
  launch starts) switches its frameloop to demand after the first frame;
  it was rendering at full rate behind an opaque overlay for the whole
  launch sequence. Measure with the desktop app's browser pane on a
  blank page: the pane's own galaxy on the same iGPU turned one TBT
  reading from 2 s into 13 s. Local headless Chrome uses the real GPU
  (ANGLE D3D11), so the software path only shows on PSI.
- *The ship has mass* (2026-09-19). Ali: "spaceship motion needs to be
  better". `Companion` is a damped spring now (ω 3.1, ζ 0.78; stiffer on
  a departure), not a lerp — velocity is a state, so the ship has an
  **entrance** (from beyond the top edge on the station's own side,
  `enter("above")`, or from the top-right where `Starship` climbed out
  on the home hand-off), a **departure** (on `space:warp` it goes full
  burn ahead and up out of the frame, shrinking; the new route's
  entrance brings it back), a soft overshoot on every station change,
  thrust from acceleration (`acc`) not just speed, and a little
  z-push toward the lens with scroll speed. Every appearance is an
  entrance; it never fades up in place. Two guards: on the home page
  the companion presumes the flight live until the galaxy has drawn a
  frame (`cameraFocus.tick`, 8 s ceiling) — the lazy galaxy chunk used
  to arrive after the companion and there were two ships for ~2 s; and
  while `html[data-booting]` it hides (the pad has the ship).
  **Copy avoidance** (`copyAt`): every 120 ms the plan's station is
  hit-tested on a 5×3 grid of the hull (`elementFromPoint`, then the
  caret API's text node, confirmed against its glyph rects — the caret
  snaps to the nearest text in the hit element, a column away); if it is
  over words, the first clear offset from a ranked list wins (up; up and
  toward the open sky; further out; never past 0.42 of the width), a
  new pick needs two agreeing samples, and it eases back onto the plan
  when clear. The plans stay the route; this is what "never crosses
  copy" actually enforces. `window.__cameraFocus` / `__shipState` are
  exposed for the harnesses. Avoidance is OFF below 768px: a single
  full-width column has no clear interior, and the search pulled the
  ship off the right margin onto the manifest looking for one. Check
  with `tools/pageshot-uat.mjs` (a route at scroll positions),
  `tools/copyhit-uat.mjs` (what the hit-test sees, as a map) and
  `tools/boot-uat.mjs` (boot → hold → launch, with the galaxy/ship
  flags at each beat: expect one ship on home, the companion arriving on
  a secondary page); the desktop pane is too contended to screenshot
  mid-flight — use Playwright for stills.
- *Mission control* (2026-09-19). Ali: "more good UI components". Three
  instruments, all panels for text, none a card: **`CommandPalette`**
  (⌘K / Ctrl+K / "/" or the `⌘K` key in the dock; a dialog holding a
  combobox over a listbox — pages, the ten missions, the six notes, the
  bench, the résumé and the channel, ranked prefix → substring →
  subsequence, grouped only when unfiltered; selecting fires
  `space:warp` so the ship departs first; its two lines live in
  `voice.ts` `palette`). **`Pager`** (ui.tsx) under every report and
  note header: previous, "Bay 04 / 10" with a tick per entry, next, wrapping.
  **`Readout`** (ui.tsx) on /missions: hairline cells with counted
  numbers — bays, active, shipped, the largest measured deployment —
  every value from content. Adding to the palette: a new content type
  gets a `Kind`, a group label, and `keywords` for what the label does
  not say.

- *Nose first was backwards* (2026-09-19). Ali: "the motion of the
  spaceship in the galaxy is not correct." `Object3D.lookAt()` points an
  object's **+Z** at the target — only cameras and lights use −Z — and the
  ship's nose is −Z (ShipModel). `Starship` and `SingularityScene` used
  `lookAt`, so the lead ship flew tail-first into every world and the
  black-hole ship orbited backwards; the Companion (`setFromUnitVectors`)
  and Landing (quaternions) were right, which is why they looked right.
  Both now build the frame with `Matrix4.lookAt(eye, target, up)` +
  `setFromRotationMatrix`. Any new ship driver: never `g.lookAt()`.
  Verified with `tools/transit-uat.mjs` — read the frames for the
  nozzle rings (aft) and the needle (fore), not the silhouette; the fins
  read as a nose at thumbnail size and that is how this shipped. With the
  nose forward the hull reached over the opener's pitch, so `STATION` is
  up −0.1 (was −0.24). Also: `cameraFocus.ship` is snapped on the
  galaxy's first frame (the one-second ramp let the companion fly in and
  out during boarding), and the galaxy's 20 fps demand cap applies only
  to a software rasteriser (`perf.software`) — on a real GPU at a low
  level the hero scene keeps every vsync.
- *The studio* (2026-09-19). Ali, three times: "you didn't add my
  freelancing experience." Smaak.ux was a logo grid; `/studio` is a deck
  now — the eight PROFILE.md clients (deliverable exactly as PROFILE.md
  words it; a client without a Behance cover projects its MARK,
  `Hologram fit="contain"`) and six brand/product pieces from Behance
  (`public/studio/*.png`, downloaded from behance.net/aliak8 at Ali's
  instruction; posters and templates are linked in the foot, not
  projected). `content/studio.ts` is the source and every `brief` is a
  description of what was made — no outcome is written because none is
  on file. It is in the nav (plain: "Freelance work"), the palette
  (`studio` group), the sitemap, the deck flight plan, and `/about`'s
  Studio section hands off to it. The PM line: PROFILE.md still says
  "Product Engineer & UX Strategist, targeting product roles"; Ali has
  said the MapMyIndia PM move is coming — it goes on the site the moment
  it is in PROFILE.md, not before.
- *Sound* (2026-09-19). Ali: "we need sound too in the website."
  `lib/spaceSound.ts` is the whole instrument, synthesised in Web Audio
  (no files): an ambient pad + air, the ship's **engine** (sub oscillator
  + exhaust hiss following `shipState.thrust` — scrolling burns, a
  departure roars), and one-shots (tick, click, open/close, log, warp,
  launch, land, ping). **Opt-in, always** — the speaker in the dock
  (`SoundToggle`) or on the launch screen; preference in localStorage
  `space-os:sound`; a saved "on" arms on the first gesture
  (`SoundSystem`); reduced motion never auto-enables. Components dispatch
  `space:sfx {detail}` (or `sfx()`), never import the graph. The
  galaxy's HUD mute mirrors the same state and no longer silences the
  site on unmount. Levels are a room tone (master 0.16); do not add a
  soundtrack or a voice.
- *The launch screen is a countdown, not a gate* (2026-09-19). Ali: "a
  great loading screen." Progress is real — fonts, `space:stars`
  (DeepSpace's first draw), `space:pad` (BootShip's first frame),
  `space:ready` (galaxy; a 1.2 s floor off the home page) — shown as a
  percentage top-right that creeps but never lies. Once ready a launch
  window opens: **T−05 → T−00 and the ship launches itself**; the hold
  still launches sooner (and pauses the count), Skip still cuts through,
  reduced motion auto-launches at 2 s. A scan line sweeps the pad while
  it waits. Log lines blip, the hold spools a tone, launch is a whoosh —
  if sound is on. The typing timer never lowers `lines` (readiness can
  reveal them all first). Check with `tools/boot-uat.mjs` (auto-launch)
  and `HOLD=1 node tools/boot-uat.mjs`.

- *Ten legs, not six* (2026-09-20). Ali: "home page content is too less
  — sections." The 2026-09-18 cut left the front door with no person, no
  ledger, no résumé and no studio. Four legs came back, each a place with
  an object and every line PROFILE.md's: **02 Operator** (`OperatorLeg`:
  the portrait matrix, the core story in three lines, the operating loop
  as one numbered strip, a hairline fact list — role, desk, studio,
  looking for, base), **05 Impact** (the `Impact` ledger + ownership
  matrix, shared with `/about`), **07 Flight log** (`LogLeg`: the six
  roles on a dashed route with diamond waypoints, first point of each),
  **08 Studio** (`StudioLeg`: four Smaak.ux projectors, the door to
  `/studio`). Leg numbers are hard-coded in each component's
  `SectionHead` label (Hangar 03, Debrief 04, Rules 06, Notes 09,
  Touchdown 10) — renumber them when a leg moves. `HOME_PLAN` was
  re-plotted from `tools/sections-uat.mjs` (H 16472 at 1440×900):
  operator and log hold the copy left and give the ship the right; impact
  and studio are full-width panels/projectors and get the small high
  pass. Copy avoidance now sees the fixed chrome too (the rail's "Leg 07 /
  10" counted as sky and the ship sat on it). "Less page, more sky" still
  governs TYPE — nothing here scaled the type up; the page got longer, not
  louder.

- *The audit sweep* (2026-09-20). Ali: "do all audits and complete it."
  Five harnesses now cover what a release needs, all against the
  production server on :3210 (`BUILD_DIR=.next-prod`):
  `tools/seo-uat.mjs` (every sitemap route: status, title ≤65,
  description 70-165, one h1, canonical, og:image/title, valid JSON-LD,
  img alt, no DRAFT/undefined in copy, every internal link resolves),
  `tools/console-uat.mjs` (every route loaded and scrolled: page errors,
  console errors, failed requests — the only noise is three's
  `THREE.Clock` deprecation and a Next CSS preload for the deferred
  ship), `tools/mobile-uat.mjs` (375 and 320: sideways pan, elements past
  the edge, text under 11px, taps under 36px, top+mid shots),
  `tools/reserve-uat.mjs` (each `.flies` row's reserved vs rendered
  height — names the row behind a `shift-uat` finding) and
  `tools/lighthouse-uat.mjs`. What they found and the rules left behind:
  (1) every meta description ran 180-310 chars and three titles passed
  75 — `clipDescription()` in seo.ts clips at a word boundary, reports and
  notes use absolute titles (`Title — Ali Azam Kazmi`), every static
  description is under 158; (2) missions without a cover had no og:image —
  a route that sets its own `openGraph` does NOT inherit the root
  `opengraph-image`, so it is named explicitly as the fallback;
  (3) the global `.flies` reserve (420px) tied with a module's own on
  specificity and won on load order — /decisions reserved 420 per beacon
  against 233 rendered and pulled the page up 192px; the global rule is
  `:where(...)` now (zero specificity) so a module's reserve always
  wins; (4) at 320px the dock ran 59px past the edge — below 400px the
  Overview toggle is its glyph and the brand its mark; (5) mono labels
  hard-coded at 8-9px were unreadable on a phone — every such size is
  `max(0.5625rem, var(--micro-floor))`, and the floor is 11px under
  640px (`--type-micro` 12px there), 0 on a desktop; (6) without JS the
  five featured missions were unreachable on a desktop (the flight's
  fallback list is display:none above 768px) — `data-nojs` on the list
  and a rule in the layout's `<noscript>` show it; (7) the ship's lamp
  and the note rows' fly-in transforms measured wider than the viewport —
  the companion layer and the note list clip (`overflow: hidden/clip`),
  no reader could pan but the audit could. Run the five before a release;
  the SEO and console ones should read "clean" and "silent".

- *Shaders compile off the main thread* (2026-09-20). Profiling
  (`tools/profile-uat.mjs`, real Chrome via `CHROME=1`, and
  `tools/glblock-uat.mjs`, which times every blocking GL query and names
  the shader it waited on) found the last long tasks on every first
  visit: 1.1–2.9 s of synchronous shader compilation the moment a scene
  first drew. Four causes, four rules:
  (1) `renderer.debug.checkShaderErrors` is OFF in production
  (`lib/gl.ts` `quietGL`, on every `<Canvas onCreated>`) — with it on,
  `onFirstUse` reads the info logs, which waits for the compile;
  (2) every scene compiles through `WarmShaders` (`useWarmShaders.ts`):
  `renderer.compileAsync` (KHR_parallel_shader_compile, which ANGLE
  D3D11 has), and the Canvas holds `frameloop="never"` until it resolves
  — nothing may render before, and nothing may be `visible=false` during
  (`compile()` gathers lights with `traverseVisible`; a hidden root
  compiled light-less programs that the real render replaced, synchronously);
  (3) the ship's environment map (`shipEnv.ts`) is built once per
  renderer, before the materials compile, with PMREM's own materials
  pre-compiled on real planes with a render target bound — and it is
  built only at the **high** perf level: PMREM's GGX convolution program
  could not be warmed (its key differs from any pre-compile; ~550 ms per
  canvas on an iGPU, ×4 under the mobile audit) and a 375px hull does not
  show the reflection; (4) any new `<Canvas>` gets `onCreated={quietGL}`,
  a `WarmShaders` child and the `warm`-gated frameloop. Result on
  /field-notes mobile emulation, real Chrome: long tasks 749+1544+2960 ms
  → 53+213+63 ms, zero blocking GL queries. `window.__gls` lists every
  renderer for the harnesses (`tools/programs-uat.mjs`).

- *The recompile hunt* (2026-09-20, later). The home page still froze
  mid-scroll (long tasks 542/668/926/1105 ms) with every scene warmed.
  `tools/progkeys-uat.mjs` (every program a renderer compiles, with its
  #defines and light counts, and a Δ against the last of its family) and
  `tools/progdelete-uat.mjs` (createProgram/deleteProgram with call
  stacks) named three ways a warmed scene compiles again, all fixed:
  (1) **hiding a group that holds lights.** Three keys every lit program
  on the visible light set; `group.visible=false` on the ship (four
  lights) recompiled the whole canvas, and showing it recompiled it back —
  the Touchdown paid ~2 s twice, the Starship the same in the galaxy.
  Drivers call `ShipHandle.setShown()` (hides the airframe group only;
  the engine lamp lives outside it and goes to intensity 0). Never toggle
  `visible` on a light or its ancestor; never mount a light late.
  (2) **R3F's default shadow type.** `shadows` (boolean) sets
  PCFSoftShadowMap; three r185 swaps it for PCF on the first shadow pass,
  and that is in every key — the whole scene compiled again one frame
  after warm-up. Canvases with shadows pass `shadows="percentage"`.
  (3) **materials born without the map.** A canvas mounting after the
  bake got the env map a frame later, React replaced the four ship
  materials, the first set was disposed and the second compiled
  synchronously. `shipEnvIfReady` now hands a later renderer its
  `fromBaked()` copy synchronously, materials that want the map carry
  `userData.wantsEnv`, and `WarmShaders` waits (bounded) until none is
  without it. And the one that "could not be warmed": (4) **linked is not
  compiled on ANGLE.** PMREM's GGX program passed `compileAsync` and still
  blocked 1.8 s at first use (`getProgramParameter(ACTIVE_UNIFORMS)` —
  `glblock-uat` now names the query and the caller). Three keys on the
  geometry's attribute set (`HAS_NORMAL`: PMREM's planes have no normal,
  a PlaneGeometry does) and the D3D11 driver builds per-input/output-layout
  executables at DRAW time. `shipEnv.ts` warms on a plane with PMREM's
  exact attributes, DRAWS each material once into a HalfFloat linear
  target, and polls a `fenceSync` before the real pass. Result: zero
  blocking GL queries through boot and a full home scroll; the env map is
  back on every canvas at "high". Run `CHROME=1 BOOT=1 node
  tools/progkeys-uat.mjs /` after touching lights, shadows, materials or
  env maps: a family that appears twice on one renderer is a bug.
- *Style and layout, per frame* (2026-09-20, later). `tools/layout-uat.mjs`
  (a Chrome trace: forced Layout/UpdateLayoutTree by initiator,
  invalidation reasons by node, main-thread animations with Blink's
  reasons, long tasks) showed the scroll sampler was blamed for layout
  that CSS animations dirtied: a CSS `transform` animation on an SVG
  child (robot jets, drone rotors) is a layout per frame, on or off
  screen; `offset-path` (the Debrief masses), `top`, `transform-origin`
  and `var()` in keyframes run on the main thread. Rules: animate SVG
  children with opacity only; decorative loops on objects outside
  `.flies` pause off screen (`useOnScreen` → `data-off` →
  `animation-play-state: paused`; RobotGuide, Singularity); sweeps use
  translate, not top; the drop hint keeps a fixed origin.
  `contain-intrinsic-size` is the two-axis form `none auto Npx` — the
  one-value form reserved the WIDTH too and a 320px phone overflowed
  /field-notes by 104px (rows clipped their titles).
- *DumbMoney* (2026-09-20). Ali: founder & CPO, "I need a dedicated
  page." `/dumbmoney` is a venture page in the report's shape (hologram
  of the live site, manifest with the link and the co-founder, results
  strip honestly pending, ownership, rows, the two blog posts beside a
  phone capture). Facts in PROFILE.md "Venture"; the site's own public
  counters disagree with each other and are not results. In the nav after
  Studio, the palette, the sitemap, the flight log (`experience[0]`, org
  linked), the home opener and the /about lede. Founding date and the old
  résumé's numbers still wait on Ali.
- *More objects* (2026-09-20). Ali: "we need more elements like the
  spaceship" and "drones can be better looking." `Satellite`
  (`SatelliteModel`/`SatelliteScene`, PBR relay: foil bus, solar wings,
  gold dish, emerald beacon) is the /contact header figure —
  `PageHeader figureWidth` widens the slot. The drone SVG was redrawn
  (sculpted shell, motor cans, rotor rims, gimbal, LED seam, lit nav
  lamps) — same viewBox, same slots. A photoreal object per place is the
  pattern; one `View`-style shared canvas is the next step if drones go 3D.
- *The launch screen replays.* `?launch` on any URL forces it; the palette
  has "Replay the launch sequence." Ali reloaded the same tab and could
  not find it — the session flag is per tab.
- *The app shell* (2026-09-22). Ali: "the site is not at all mobile
  responsive … same UI but it should look more like a mobile application."
  Phone sheets (`tools/mobile-shots.mjs`: viewport frames per route
  stitched into one contact sheet — a full-page shot repeats sticky
  sections and times out on canvases) showed the companion over the
  operator's copy, the ownership matrix and the footer links, and the
  desktop dock floating over the flight list. Below 768px `MobileShell`
  is the chrome: a top bar (mark, "At · <screen>", search → the palette,
  and an empty right end — the ship's **berth**) and a five-tab bar
  (Home = ship, Missions = world, Operator = landed ship, Channel =
  satellite — the icon-lab renders — and Menu, a wireframe glyph, which
  dispatches `space:overview` so Nav opens the shared overview). The dock
  is `display: none` there; `main` pads for the bars (`--app-top`,
  `--app-bottom`, safe-area insets, `viewportFit: cover`); the report
  rail sticks under the bar. `Companion` on a narrow viewport flies
  `dockedPlan()` — the berth's centre in pixels, every page, home
  included — so the one ship is docked in the chrome like a status icon
  instead of crossing a full-width text column. The site is installable
  (`public/manifest.webmanifest`, ship icons `public/icons/app-*.png`,
  `appleWebApp`). Landing's stage caption owns the width on phones and
  the readout stays one line. Check with `tools/mobile-shots.mjs` and
  `tools/mobile-uat.mjs`; the CRLF trap: `globals.scss` is CRLF, so a
  multi-line string replace from Node silently misses — use Edit.
  Second pass, same day: the home flight on phones is one screen of
  galaxy (the stage was growing to ~1350px around the list inside it,
  canvas and all) with the opener over it, then the five systems as an
  **app list** under the stage (index, title, two lines, chevron,
  hairlines); the ownership matrix is rows below 640px (`Impact`
  `.stack`: title, status, the four columns as tags, struck through
  when not owned) — a sideways-scrolling table is a spreadsheet. And a
  warm-up bug only a phone showed: `InteractiveGalaxy` decided
  `isCoarse` in an effect, so WarmShaders compiled the mouse scene and
  the real first draw compiled the touch scene synchronously
  (`tools/progdiff-probe.cjs`: 14 → 30 programs at the first frame). It
  is decided in the initial state now (`ssr: false`, nothing to
  mismatch). `useWarmShaders` `settled()` also has a 1.5 s grace after
  which a program with LINK_STATUS true counts as ready —
  COMPLETION_STATUS_KHR stayed false for ever on one galaxy program.
  `window.__warmAt` lists each canvas's release time;
  `tools/tick-probe.cjs` traces pending programs → warm → first frame.
  Timing on this machine is only meaningful when Ali's Chrome is idle.

- *Flight data* (2026-09-22). Ali: "do an audit … see if you have taken
  all data abt me, create stats and data analytics on my projects."
  `/flight-data` is the portfolio counting itself:
  `src/content/analytics.ts` derives every series at build time from the
  same content objects the site renders — inventory, technology frequency
  across the ten missions, ownership per column, **evidence coverage**
  (measured / named-but-not-measured / no public metric, per mission),
  words written, and how complete the record is. `Bars` is the
  instrument (hairline rows, a scaleX fill on the compositor, staggered
  on arrival). Nothing here is a claim about an outcome — those stay in
  `results.ts`, transcribed from PROFILE.md — and no number on the page
  can be hand-edited, because there is no number in the page. Linked from
  /about's Impact head and /missions' index head; deck flight plan (its
  bar rows are full-width, and the counts at their right end are text).
  `tools/profile-coverage.mjs` is the other half of that audit: it pulls
  every named entity out of PROFILE.md (projects, employers, clients,
  case studies, certifications, leadership, links, skills) and fails if
  one is not in `src/content` — it found the Coursera link, six skills
  (HTML, CSS, SQL, Git, Postman, Vite) and a truncated certificate name
  that had never been transcribed. Run it with the five release
  harnesses. Also fixed in the sweep: the footer links were 26×25 taps
  (now a 36px floor) and `ClientGrid` `.work` was 10px on a phone —
  the mobile audit now reads zero tiny text and zero small taps at both
  375 and 320.

- *Eleven legs: the dispatches* (2026-09-23). A week of analytics: 19
  visits to `/`, and `/writing` nowhere in the top pages — because the
  front door never mentioned that the operator writes. Ten legs listed the
  missions, the studio, the rules, the log and the case studies, and not
  one of them the essays. `DispatchLeg` is leg **10** (Touchdown is 11
  now, passed as `Landing label`): the transmitter truss on the left (the
  same object `/writing` opens on — an essay is a transmission, so it
  gets no hologram; desktop only, a 220px canvas on a phone put a screen
  of nothing above the rows) and the three most recent pieces as hairline
  rows. `HOME_PLAN` re-plotted from `tools/sections-uat.mjs` (H 17541):
  dispatches at 0.87 takes the high LEFT, since the rows hold the right.
  Two more routes out of the writing: `writingAbout(href)` in
  `writing.ts` is the reverse of each piece's `related`, rendered by
  `RelatedWriting` on every mission report, field note, `/missions` and
  `/dumbmoney` — essays linked into the work and nothing linked back.
  And `/feed.xml` (app/feed.xml/route.ts, declared in `alternates.types`):
  the hosted essays and the field notes, description = each piece's own
  one-liner, never an excerpt. Also fixed: `ReportNav` items were 30×28
  taps ("UX") — 36px floor now.

- *Questions* (2026-09-24). Ali: "we need a FAQ page, I think that will
  help to get more SEO." The premise needed correcting first and the
  correction shaped the page: **Google deprecated FAQ rich results on
  7 May 2026** (Search Console stopped reporting them in June), so FAQPage
  schema no longer wins a dropdown in the results list and is not a traffic
  lever. `/faq` was built for the two things that are real — a recruiter`s
  screening questions answered before they have to ask, and grounding for
  answer engines, which do read structured Q&A. Twelve questions in
  `content/faq.ts`, every answer a PROFILE.md fact or a link to a page
  built from one; each question is an h2 so an answer engine can attribute
  one cleanly. `faqJsonLd` in seo.ts carries the same pairs plus an `about`
  pointing at the Person node. What is NOT on the page is the point:
  notice period, remote/relocation, salary and references are listed in
  `awaiting` and stay off until Ali answers, because a guess in an FAQ is a
  guess a recruiter holds him to.

- *Smaak.ux has its own page, and its own rules* (2026-09-26). Ali: "I need
  a separate page for smaak.ux, only my freelance work … its gonna be my
  freelance portfolio like a designer portfolio so be creative, sassy and
  have funny humour … I need 3D scroll." `/smaak` is that page; `/studio`
  stays exactly as it was — the deck of client work plus the independent
  Behance pieces, in the site's own language. **Two exceptions live on
  /smaak and neither is an oversight:**
  (1) **Colour.** ~~WITHDRAWN 2026-09-28 — see "The Smaak blue is withdrawn"
  below; the page is emerald now.~~ The page was Smaak blue (#0066FF / #00CCFF / #4D9FFF),
  against the black-and-emerald rule and against the blue cast rejected on
  2026-09-12. The studio is a separate brand and this is its page inside the
  portfolio, not another room of it. The blue is scoped to local custom
  properties on `.smaak` and never written back to the tokens, so the next
  route repaints emerald.
  (2) **Voice.** "The humour is mission control's … do not add a second
  kind" governs Space OS. A designer's portfolio has its own mouth and Ali
  asked for this one specifically. The joke is still never on a client and
  never on a number.
  The object is `SmaakPlanetScene` — the "CyberPlanet" ported from Ali's own
  studio repo (D:/lap165/Projects/smaak-ux, `src/components/scene/Hero3D.tsx`):
  void core, glass shell, wireframe layer, data ring, orbiting particles. The
  port added what this repo requires — `quietGL`, `WarmShaders` with the
  frameloop held at "never" until warm, a pause when off screen, dpr /
  sparkles / particle count scaled by `perf.level`, the glass shell degraded
  below "high" (transmission is a second render pass per frame) — and DROPPED
  `Environment preset="city"`, which fetches an HDR from a CDN at runtime and
  would need a CSP origin. Scroll drives the planet through `scroll-signal`
  `damp()`, never read raw.
  Content: **Sunder Masala and Wolf Casa are confirmed clients** as of this
  date — Sunder Masala had sat in PROFILE.md's "Unverified — DO NOT USE" list
  since the project began, and is Ali's work after all. Scope on both is his
  words: website UI, content, branding, market strategy. Their own facts (a
  1975 founding, a 100,000 sq ft showroom) are labelled as the client's,
  never as his results. Four of ten client industries are documented, read
  off the clients' own sites and dated in PROFILE.md; the other six show
  nothing rather than a guess.
  Routing trap: `/smaak` used to REDIRECT to `/studio`, and that redirect had
  to be deleted or it shadows the route entirely; `/smaak-ux` now points at
  `/smaak`.
  JSX trap, hit for the second time: `&nearr;` is not in Babel's entity table
  and renders as literal text — use the glyph ↗. It had already shipped that
  way on /faq, and StarDetailDrawer.tsx carries a comment about the same bug.

- *The dome gallery* (2026-09-27). Ali: "we need a gallery kinda thing like
  a dome gallery in smaak.ux and a better visual, it should look like a
  design studio, and my designs from figma and behance displayed."
  `DomeGallery` on /smaak hangs the work on the inside of a sphere with the
  reader at its centre: drag spins it with momentum, hover lifts a piece and
  names it in an HTML caption (a label that must be legible is not a job for
  a texture), click opens it where it lives. Two things that had to be
  measured rather than guessed:
  (1) **Placement is rings, not a golden-angle scatter.** Spread evenly over
  a whole sphere, fourteen pieces put exactly ONE frame in the camera's cone
  at rest — an empty blue room with a poster in it. Two rings of seven,
  offset by half a step, keep four to six in front of the reader.
  (2) **The lookAt trap, again.** `Matrix4.lookAt(p, centre, up)` is the
  CAMERA convention (−Z at the target). A PlaneGeometry's face is +Z, so
  every frame faced outward and the reader saw mirrored backs through
  `DoubleSide` — "vivo" rendered "oviv". `setFromUnitVectors` puts +Z on the
  direction, and the material is `FrontSide` now. CLAUDE.md already carried
  this rule for ships; it applies to any plane on a sphere.
  Content is `content/gallery.ts` — fourteen pieces, each one Ali's, each
  linking to its Behance gallery or the live site. Textures are 640px WebP
  bakes (`tools/studio-textures.mjs`): the sources are 6.7 MB and the planes
  are ~400px on screen, so the dome costs 0.29 MB rather than a hero-image
  budget. **The grid underneath is not a placeholder** — it is always in the
  DOM, it is what a crawler reads and what reduced motion or a missing canvas
  leaves behind, and it only dims once the dome is live. (~~Thumbnail grid~~
  SUPERSEDED 2026-09-30: it is a text index now, and the dome's frames are
  holograms — see "Smaak speaks Space OS" below. Do not bring back
  full-colour thumbnails or full-colour frames.) Two covers were
  added by screenshotting the live sites Ali built (sundermasala.com,
  wolfcasa.in) at 1440×900.

- *The gallery is on both pages now* (2026-09-28). Ali: "I need a gallery
  section on main home page and smaak.ux." `DomeGallery` takes a `tone`
  and an `items` slice, so one component serves two palettes: **emerald by
  default** (the home page is Space OS) and `tone="smaak"` for the blue on
  /smaak. Only the chrome changes — frame hairlines, hover colour, the tint
  on the drag sphere and the box's own glow; the artwork is whatever colour
  Ali made it. The blue must never reach the front door.
  On home it sits at the top of the **Studio leg (08)**, showing ten of the
  fourteen pieces, with the four hologram projectors kept beneath it: a
  hologram is how this site says "project", and the leg still hands off to
  the deck. No new leg, so nothing was renumbered — but the leg grew from
  ~900px to 1891px and `HOME_PLAN` was re-plotted from a fresh measurement
  (1440×900, H 19511). The studio waypoint moved to the left margin, high
  and small: the dome fills the width and takes the drag, so the ship keeps
  clear of it.
  One thing worth knowing before touching it: on home this is the SEVENTH
  canvas and its fourteen textures decode behind six other scenes —
  measured at 10–15 s to the first drawn frame, against ~3 s on /smaak. A
  bordered empty box for that long reads as broken, so the scene reports its
  first drawn frame (`onReady`, fired from the first `useFrame` after
  `useLoader` resolves) and the box says "Hanging the work…" until then. The
  grid underneath only dims once that fires, so the work is never hidden
  behind a canvas that has not arrived.

- *The Smaak blue is withdrawn* (2026-09-28). Ali, two days after asking
  for it: "for the smaak section we need better UI with our space theme."
  **The colour exception recorded on 2026-09-26 no longer applies** — do not
  reinstate it from that older note. /smaak is Space OS now:
  - the bespoke hero is gone, replaced by the site's `PageHeader` (label,
    plain name, title, lede, the route's object in the right column) plus a
    `Comms` line, so the masthead matches every other page;
  - `smaak.module.scss` defines no local custom properties at all — every
    colour is an ordinary token, and the file is layout only;
  - `SmaakPlanetScene` follows the palette rules rather than Smaak's brand:
    the body is ochre lit by one warm sun ("amber is for the field"), the
    shell, wireframe, ring and orbiting particles are emerald, and the dust
    band is warm. No hex in that file is blue;
  - `DomeGallery`'s second palette is deleted rather than left as dead code.
    `DomeTone` is a one-member union now, kept only as the seam to widen if
    another palette ever earns its place.
  What did NOT change is the voice: Ali asked for sassy copy on 2026-09-26
  and asked for space-theme UI on 2026-09-28, which are different requests.
  The writing stays; the furniture changed.

- *The footer was paying for a desktop layout on a phone* (2026-09-29). Ali:
  "the footer not responsive on mobile, too much scroll, optimize wrt
  mobile." Measured at 375px rather than guessed (browser pane, production
  build): the footer alone was 1531px — more than the whole viewport twice
  over — because `.footerInner`'s three-column grid (`auto-fit,
  minmax(min(100%,220px),1fr)`) has no room for two 220px tracks under
  ~460px, so Navigation (9 links) and Elsewhere (10 links) each fell back to
  ONE PER ROW: 404px and 452px of stacked 36px tap targets, for lists that
  are one word each. `.footerLinks` (new; Footer.tsx now wraps each
  column's links in it) wraps them into a chip row below 640px instead —
  same 36px floor per chip, four or five to a line — which took the footer
  to 939px. `.footer`'s own `min-height: min(88vh,760px)` assumed the
  columns sit side by side (true from ~700px up); below 640px it's capped
  at `min(56vh,460px)` so a short phone doesn't carry a canvas taller than
  its content needs.
  The bigger number was the Studio leg, not the footer: 5623px on a phone,
  because `DomeGallery`'s always-in-DOM fallback grid (`minmax(190px,1fr)`,
  the crawler/no-JS copy of the fourteen gallery pieces, dimmed once the
  dome canvas is live — see the 2026-09-27 note) also floors at one column
  under ~400px and stacked fourteen full-width covers into ~3800px beneath
  a dome almost every phone can already render. Two columns below 640px
  cut it to ~1900px (and on 2026-09-30 the grid became a text index —
  see "Smaak speaks Space OS"). Home page total, 375px, measured end to end: 23331px
  → 20840px. Checked with `mobile-uat.mjs` (375/320, both `/` and
  `/smaak`: no pan, no overflow, no tiny text, no small taps) and
  `shift-uat.mjs` (no new shrink). `HOME_PLAN` was not re-plotted: both
  fixes are gated `max-width: 640px` and the desktop-viewport section
  fractions `sections-uat.mjs` reads for the plan are unchanged.

- *The Smaak planet was never actually lit* (2026-09-29). Ali sent a
  screenshot: a flat dark-green wireframe ball with a muddy blue-grey haze
  behind it, and "imprve this ui." Two separate bugs, both leftovers from
  the 2026-09-28 retheme that fixed the scene's own hex values but missed
  what surrounded them:
  (1) **The stage's CSS glow** (`SmaakPlanet.module.scss` `.stage::before`)
  was still Smaak blue (`rgba(0, 102, 255, …)`) — the scene went emerald/
  amber that day, the halo behind it did not, so the planet sat inside a
  tint fighting its own colour. Now amber-core/emerald-falloff, matching.
  (2) **The body and the glass shell were unlit.** Both bugs are the same
  shape: `meshPhysicalMaterial` properties that depend on an environment
  map (`metalness` on the body, `transmission` on the shell) with no
  environment map to depend on — `Environment preset="city"` was cut for
  CSP back when this was ported (see the file's top note). Without one,
  high metalness/low roughness reads as black outside its one direct
  specular hit, and `transmission` at `roughness 0` has nothing correct to
  refract, so both layers rendered as a near-black wireframe ball no matter
  what colour they were given underneath. Confirmed by isolating it: swap
  the body for a flat unlit `meshBasicMaterial` for one frame and it draws
  fine, so the geometry and compositing were never the problem. Fixed by
  carrying the body's warm colour on `emissive` instead of depending on the
  point lights resolving through a PBR path that wasn't reaching it, and by
  dropping the shell's `transmission` for a plain translucent material —
  which is what it was optically doing anyway with nothing behind it to
  refract. `clearcoat` stays on both for a highlight where the lights do
  land. Any future `meshPhysicalMaterial` in this repo: if it leans on
  `metalness`, `transmission`, `sheen`, or anything else that reads the
  environment, and the scene has no `<Environment>`, check what it looks
  like with an unlit material before assuming the colours are wrong.
  SUPERSEDED 2026-11-23 (Ali: "make the studio look better"): the
  CyberPlanet is gone. `SmaakPlanetScene` draws a ringed ochre gas giant
  with the galaxy’s own `planetShader.ts` (KIND 0, terminator, ring shadow,
  scattering limb; the sun at the scene origin, the world offset at `AT`)
  plus one thin emerald orbit as the instrument. No emissive body, no green
  shell, no wireframe layer: a world is photoreal, an instrument is a line.

- *Smaak speaks Space OS* (2026-09-30). Ali: "the smaak section on the
  entire website looks off, not going with the theme." Measured first —
  real-GPU stills of every Smaak surface beside the home Hangar. `/studio`
  and `/about` already spoke the site's language (emerald holograms,
  grayscaled marks). What did not was the **dome gallery** (home Studio leg
  and `/smaak`) and three `/smaak` details:
  (1) The dome was a bordered green box of full-colour screenshots — the
  only saturated imagery anywhere on the site — every frame rolled at a
  different angle, under a 109° horizontal lens. Its frames are
  **holograms** now: a `ShaderMaterial` doing to each texture what
  `Hologram.module.scss` does to a cover (luminance onto the #1a8f68 →
  #4de3aa ramp, scanlines, edge light, inset glow, a sweep band, chamfered
  corners; dark areas mostly sky, with a tinted-glass floor so dark UI still
  reads as a plate). The one piece being looked at **resolves into its true
  colours** (`uLit`) — the screen's single accent event, and how a
  designer's work can still be judged in the colours it was made in. No
  box: the canvas clears transparent, is masked into the sky, and a faint
  lat/long wireframe of the dome is the structure the plates hang on.
  (2) The roll was `setFromUnitVectors(+Z, inward)` — the shortest arc rolls
  any frame both off the equator and off to the side. Frames get an explicit
  basis (x = worldUp × z) and hang upright. Lens 52° (60° on a portrait
  stage, `Lens`). A third orientation trap on record, after the ship's
  `lookAt` and the mirrored "oviv".
  (3) The thumbnail grid under the dome is a **text index** (hairline rows)
  that is also the dome's legend: pointing at or tabbing to a row turns that
  piece to the front (`π − θ`) and lights it; pointing at a frame lights its
  row. It is still what crawlers, reduced motion and keyboards get. Six
  pieces had no link; they take their Behance URL from `studio.ts`.
  (4) R3F fires `onClick` on whatever the pointer went DOWN on, however far
  it moved — a drag that began on a frame opened a new tab. Gate picks on
  `e.delta`. Touch has no hover, so the first tap turns and lights a piece,
  the second opens it, a tap on sky lets go; `touch-action: pan-y` (was
  `none`: half a phone screen a thumb could not scroll past).
  (5) `/smaak`'s client logos are grayscale at rest (ClientGrid's
  treatment) and colour only on the row being read; `/smaak` flies the
  **deck** plan — the prose plan parked the ship on its right-column notes.
  Checked: mobile-uat clean at 375/320 on `/`, `/smaak`, `/studio`,
  `/about`; shift-uat no new shift; console silent; seo-uat clean. Home H
  18516 → 18428 at 1440, every leg moved ≤ 0.004 — `HOME_PLAN` not re-plotted.

- *Two guides on agents, and /smaak's clients projected* (2026-10-01). Ali:
  "add and post blogs on ai agents we can use like library and use seo
  keywords, write a good humanised blog, and improve the smaak section."
  **The guides.** Read both ways, so two pieces (`kind: "guide"`):
  `/writing/ai-agents-you-can-use` (a library of ready-made agents, shelved
  by job: coding, office work, browser, research, support, self-hosted) and
  `/writing/ai-agent-frameworks` (the SDKs you import like a library:
  vendor SDKs, independent frameworks, TypeScript, the protocols). Every
  product fact was checked on the day against current sources, because this
  shelf changes monthly — OpenAI's Agent Builder shuts on 30 Nov 2026, Atlas
  folded into ChatGPT, Cowork merged into the Claude app on 16 Sep, dots and
  the Agents API landed at DevDay on 29 Sep. Re-verify before reusing a
  date. Nothing claims Ali uses a given tool (PROFILE.md does not say so);
  the voice is a curator's judgement plus his fleet-software lens (the
  alarm/ticket chain, the autonomy dial), and both end on "What I would
  measure" like the essays. Written to the humanised-writing skill: British
  spelling, no em-dashes, no AI-cliché vocabulary — and an identical
  "The code is on GitHub." closing eleven entries was itself a tell, so the
  links are woven into the prose.
  **Body markup grew two things** (`lib/bodyText.ts`, `ui.tsx` `Body`):
  `### ` is the level under a `## ` subhead (an entry inside a section), and
  `[label](https://…)` / `[label](/path)` is a link, parsed into elements,
  never injected. Short link text fails the 36px tap floor (`MCP`, `A2A` at
  34×21) and is poor link text anyway — link a descriptive phrase.
  `plainBody()` strips the markup for counts. `Piece.keywords` leads the
  page's keywords and the Article JSON-LD. Also fixed: `pieceJsonLd`
  counted words with `split(/s+/)` — the letter s — so every piece's
  structured data carried a wrong word count.
  **/smaak.** The three clients with work on file (Sunder Masala, Wolf Casa,
  Lean Multiverse) are hologram bays now — a client project is a project —
  and the other seven are a two-column roster of hairline rows instead of
  ten identical full-width rows. The service counters are the `Bars`
  instrument (deliverables out of 10); the empty band under the intro holds
  the studio `Readout` /studio uses. `.bay` reserves 520px (renders 561 at
  1440; `reserve-uat` checked). Not done, and worth asking Ali: `/studio`
  and `/smaak` now list the same ten clients and compete for the same
  searches; one studio page with a redirect would be cleaner.

- *The SEO sweep: what a crawler actually found* (2026-10-02). Ali: "0
  views in last 24hrs?" plus a checklist (noindex, redirect chains,
  canonicals, no 404, descriptions, one h1, FAQ schema, breadcrumbs,
  orphans, alt text, WebP, layout shift, under 2 s, humanise, author bio,
  a Forbes backlink). The site was never blocked — 200s, `index, follow`,
  robots allows all, analytics script live — the views are low because
  **Google has indexed three pages, all from the pre-Space-OS site**
  (`site:` search, 2026-10-02). What a full crawl of the production build
  found and fixed (the crawler is a scratch script; the release harnesses
  did not catch any of these):
  (1) **Old URLs into 404s.** `/case-studies|/work|/projects/:slug` all
  went to `/missions/:slug` and `/blog/:slug` to `/field-notes/:slug`, so
  every case study and essay slug — including the one URL Google still
  holds, `/case-studies/uber-driver-retention` — landed on a 404. Those
  four are route handlers now (`app/<old>/[slug]/route.ts` →
  `lib/legacy.ts`): the slug is looked up across missions, field notes and
  writing and answered with one 308; an unknown slug goes to the index.
  (2) **Orphans.** `/faq`, `/smaak`, `/galaxy` had no server-rendered link
  (only the JS overview and the palette); the footer nav now links every
  sitemap page. (3) **Breadcrumbs** were missing on `/contact`,
  `/missions`, `/about`, `/mission-history`, `/field-notes`, `/lab`,
  `/galaxy` — `components/Crumbs.tsx`. (4) **WebP:** the portrait was an
  840 KB JPEG drawn at ≤240px (`ali-480.webp`, 46 KB; the Person JSON-LD
  keeps the JPEG) and the tab/palette icons are WebP (manifest keeps PNG);
  decorative tab icons carry `aria-hidden`. (5) **Author bio**
  (`AuthorBio`, PROFILE.md lines only) ends every essay and case study.
  (6) **Humanised:** every em-dash in visible prose across writing, field
  notes, missions, FAQ, venture, decisions, lab and profile rewritten by
  hand (brackets, colons, full stops); what remains is date ranges and
  names. (7) **The launch screen is home-only.** It ran on the first page
  of any session, so a reader landing on an essay from search sat through
  a five-second countdown — a full-screen interstitial. Deep links and
  bots skip it; `?launch` still forces it anywhere. Article prose no
  longer fades in (`data-reveal` removed from the body). Measured on the
  essay, mobile Lighthouse: FCP 3.5 → 1.2 s, LCP 6.6 → 4.4 s, CLS 0;
  desktop LCP 0.8 s, CLS ≤ 0.006 site-wide. The rest of mobile LCP is the
  framework and scene JS on a 4× CPU — the next lever is no background 3D
  on phones, which is Ali's call. Not doable from here: Search Console
  (submit the sitemap, request indexing — Ali's login), the Vercel MCP
  connector (lost its team scope), and backlinks.

- *A test suite* (2026-10-24). Ali: "improve the seo … not getting any
  view … do unit testing and other testing." First the diagnosis, so
  nobody re-derives it: a web search for "Ali Azam Kazmi" and for the bare
  token "aliazamkazmi" returned nothing from this site, while every page
  passes on-page SEO (seo-uat clean, Lighthouse SEO 100). **The zero is
  discovery and authority, not markup**: a new vercel.app host, three old
  pages in Google's index, no backlinks. A site with no traffic also has
  no Chrome field data, so Core Web Vitals cannot be what holds it back.
  The levers are Ali's: Search Console (sitemap + request indexing), Bing
  Webmaster Tools, a custom domain, and links from the profiles he owns.
  `next.config.ts` now 308s the vercel.app host to siteUrl once a custom
  domain is the production URL — a no-op until then.
  Tests: `npm test` (Vitest, `tests/unit`: SEO builders, sitemap, robots,
  old-URL redirects, referrer check, and content integrity — slugs, every
  cover on disk, every internal href resolving, no DRAFT in what readers
  see) and `npm run test:e2e` (Playwright, `tests/e2e`, against the
  production server on :3210, desktop + Pixel 7: every sitemap route
  indexable, no duplicate titles/descriptions, one-hop legacy redirects,
  page errors, skip link, palette, the launch rules, and an axe WCAG 2.1
  AA scan of 14 routes). `npm run test:types` type-checks them; they are
  excluded from the app tsconfig so a test typo never blocks a deploy.
  What they found on the first run, all fixed: the PRD essay's title was
  "How to write a PRD for a feature that can be wrong — Ali Azam…"
  (`namedTitle` drops the name whole instead); `jsonLd` did not escape
  `<`, so a "</script>" in any string would have ended the block;
  field-note word counts counted "##" as words; `BODY_LINK` accepted
  `//host` as a site path; the ⌘K and AAK controls' names left out their
  visible text (WCAG 2.5.3) on every page; the loop rail scrolled
  sideways on phones with no keyboard access. And one UX call in the
  same spirit as 10-02: a reader sent by a search or answer engine
  (`lib/referrer.ts`) skips the launch screen on the front door too.
  Lighthouse a11y on /about mobile reads 97 for a manifest label that is
  13px below the fold mid-fade at load; no reader sees it dim, left alone.
  Home performance is unchanged (mobile 38, desktop 59; seven scenes).

- *Smooth flight, red heat, the recruiter brief* (2026-10-24). Ali: "the
  space scroll on landing is not smooth … add red in 3d and some places …
  update my cv … increase seo in delhi pm … ask me questions to get people
  hrs on my website". Answers he gave are in PROFILE.md "The job search".
  **The stutter was two things, both measured** (real Chrome, production,
  Intel UHD; `tools/flightfeel-uat.mjs`, a copy of `glblock-uat` with a
  wheel-scrolled flight): (1) **the planet shader took 10-13 s to compile per
  variant** on ANGLE/D3D11 — all three kinds behind uniform branches, fifteen
  fBm calls, every 5-octave loop unrolled by the D3D compiler — and three
  variants compiled at first use mid-flight, freezing the page each time.
  `planetShader.ts` now picks the kind with a `KIND` define (per material,
  `StarSystemNode` `defines`), bumps the relief from screen-space derivatives
  instead of three more fBm taps, and runs fBm as a real loop (a bound read
  from a uniform, so the compiler cannot unroll it): 0.3-0.7 s per kind,
  same pixels (`tools/shaderbench-uat.mjs`; `tests/unit/scene.test.ts` pins
  all three). And `WarmShaders offscreen` warms the composer's render-target
  variants too — the on-screen compile missed every program the Cinematic
  pass actually draws with. Flight: 0 blocking GL queries (was 9-13 s ×3).
  (2) **"high" on an iGPU.** Cores and memory said high; the flight ran at
  12 fps; medium ran 20 fps, froze ~4 s, and the fps probe stepped it to low
  in every run. `perf.ts` `glTier()`: integrated Intel (not Arc) starts at
  **low** — 33 ms p50, nothing over 200 ms. The companion's 20 fps cap is
  software-only now (it was any "low"). **Red** (Ali chose "3D heat + one
  signal"): red is heat in the 3D — the ship's nozzle throats (`RED_HOT`),
  every fourth pad beacon (`WARN`), the black hole's receding side
  (redshift, the same Doppler term that dims it), and one rust world, IOCL
  GeoRTD, a stop on the flight (`RED_WORLD`, muted Mars albedo, not paint)
  — and exactly ONE thing in the chrome: the "on air / open to roles" dot
  (`--signal-red`, the dock and the phone bar). Never red text, buttons or
  labels. **`/hire`** is the recruiter brief: the manifest, four measured
  numbers, four claims with evidence, CV / Calendly / email — titled for
  the search a recruiter types ("Hiring a Technical PM in New Delhi?"),
  never claiming a PM title he does not hold. In the sitemap (0.9), footer,
  overview, palette, phone bar; deck flight plan (the full-width manifest);
  the FAQ's first answer points to it. `lookingFor` is "Product Manager and
  Technical PM roles", `openTo` "open to roles anywhere", `aiTools` Claude /
  Gemini / ChatGPT (his words: a vibe coder); the FAQ gained the AI and
  relocation answers. **The résumé** (`tools/resume/resume.html`, published
  with `PUBLISH=1 node tools/resume-build.mjs`) gained Mappls Shop's results,
  Toyota, VinFast / SM Green, Sunder Masala and Wolf Casa, the AI line and
  the role target; Control Tower and FASTag came off to keep one page.
  Still waiting on Ali: notice period, salary, the PM title when it lands.

- *One identity, plain labels* (2026-10-28). An outside review Ali pasted:
  "too many identities", PRD on 2/10 contradicting Rule 02, space labels as
  HR friction, résumé behind an icon, internal details. Done: one positioning
  line (`profile.title` "Product Engineer, fleet & geospatial products"; tab
  titles "Product Engineer moving into PM"; never a PM title until PROFILE.md
  has it; JSON-LD `jobTitle` is `currentRole`); DumbMoney and Smaak.ux are one
  "Also" line (opener, `RecruiterManifest`, /about lede); the opener links
  /hire first; nav, dock and phone tabs use plain words (Projects, Case
  Studies, How I Decide, Experience, For Recruiters, Contact, "Résumé ↗");
  the space names stay on the pages. The ownership matrix sorts product-owned
  rows first and names the PRDs in its footnote; Rule 02 names the three
  missions with a PRD instead of "every active mission". The API-prefix
  sentence left the Mappls Shop report. `ResumeTracker` sends a Vercel
  Analytics "Resume open" event (custom events need a Pro plan to show).
  Not done, Ali's call: a theme toggle, the custom domain, NDA review of
  client names, recommendations, the flagship PRD excerpt.
- *The paper relay* (2026-10-28). Ali: "download my resume like a 3D design
  where the user needs to swipe … and it comes out as a fax". `FaxTerminal`
  on /hire's Next step, under the plain buttons: a CSS-3D machine (faces
  folded from the top plane, no canvas, no frame loop), a visitor pass the
  reader drags through a reader strip (≥88% of the travel, or "no read"); a
  tap or Enter glides it through. The sheet feeds out of the slot on
  `steps(24)` and the PDF downloads via a hidden `download` link (so
  `ResumeTracker` counts it). Reduced motion: no glide, no feed. Sheet text
  is bars, aria-hidden, nothing under 11px. Verified at 1243 and 375 wide.
- *The inspection bay* (2026-10-28). Ali: "better components for my design
  work with our theme … make it interactive." Measured first: /studio was
  9,186px of sixteen identical emerald holograms, and not one colour Ali
  chose was visible anywhere on it. `InspectionBay` (portal dialog, no
  canvas) opens from any hologram wrapped in `InspectTrigger` (or
  `InspectButton`, the section-head door) via `space:inspect`: the piece
  arrives as a hologram and a scan line wipes it into its true colours
  (clip-path on a static-filter copy; the scan waits for the image's
  onLoad, `data-ready`, or it plays over an empty frame on a slow line), a
  2.6× loupe follows a mouse, ← → / edge arrows / swipe / filmstrip move,
  Esc / backdrop close, focus goes in and comes back, scroll and Lenis are
  held. Stage image is eager (a lazy <img> with no box lays out 0×0 and
  never loads). On /studio (all sixteen) and /smaak (the three bays);
  items from `lib/inspect.ts` `studioInspectItem`. Not on home: wrapping
  the Studio leg's holograms would move a leg `HOME_PLAN` is plotted to.
  The browser pane's screenshots lag: a shot right after a dialog opens can
  show the page through it, still green — take a second one before
  believing it.
- *The deck answers the pointer* (2026-10-28, later). Ali: "make it better
  … enhance the ui more." Three additions to the design-work surfaces:
  (1) `Hologram reveal` — pointing at a design projector wipes its true
  colours up through the plate (a second next/image at the same URL, held
  under `clip-path: inset(100% 0 0 0)` until `article:hover`, the plate's
  own hover, or the trigger's `:focus-visible`; hover-capable pointers
  only). One lit plate at a time is the accent event, the dome's rule. On
  /studio, /smaak and the home Studio leg — inside the plate, so no layout
  moved and `HOME_PLAN` stands. Missions never set it. (2) `WorkFilter` on
  /studio — instrument keys for each kind with work (All 16 · Brand 5 ·
  Product UI 3 · Website 5 · Deck 1 · Print 2); hides non-matching
  `[data-group]` rows inside `[data-work-scope]` (inline display, since the
  module's `display` beats `hidden`), shows a shelf's `data-empty-note`
  when it empties, and tells the bay (`space:inspect-filter`) so it pages
  within the kind. Brand alone: 9,523 → 5,773px. On a phone the keys are
  one swipeable row (a wrapped row cost a screen). (3) The bay: click or
  tap zooms the piece 2.4× at that point, moving/dragging pans (origin
  follows the pointer), Esc lets go of the zoom before it closes, swipes
  are ignored while zoomed; a "Resolving N%" readout counts the scan (a
  registered `@property --pct` read by `counter()`, no script) and settles
  on "True colour"; a faint emerald light-table grid sits under the work.
  Checked: mobile-uat clean at 375/320 on /studio, /smaak, /hire, /; the
  filter → bay → arrow → Esc path in Playwright on the production build.
  Git Bash rewrites `ROUTES=/studio` into a Windows path when it leads the
  value — prefix `MSYS_NO_PATHCONV=1`.
- *Success, project by project* (2026-10-29). Ali: "more enhancement each
  project stats success", then "links are there anyway". The store links
  carry public numbers, so they were read (curl + parse; WebFetch truncates
  Play pages): Intouch 1K+ installs, updated 12 May 2026; Indane Yatra
  Mitra 1K+, 4.4★ from 10 reviews, updated 19 Mar 2026 — PROFILE.md
  "Public listings", `Mission.listing` (dated `read`); shop.mappls.com is
  now Mappls Shop's link. `lib/success.ts` derives everything, nothing typed
  in: `proofOf` (measured · public listing · being measured / metrics named
  · none), `headlineOf` (first measured number, else installs), `reachOf`
  (first measured SIZE in the author's order — not a %, not the designed
  headroom after it — so nothing is cherry-picked by magnitude), and
  `boardRows`. Shown three ways: `SuccessBoard` on /missions (sortable by
  reach / proof / status / A–Z, reach on one log scale, installs hatched as
  a different unit, a "Reach:" caption where the lead result is a %, a
  table ≥1000px and a list below — six columns did not fit at 1024 until
  the cells stacked their contents; a `display:grid` td drops out of the
  row's borders); a proof badge on every `MissionRow` plus the listing's
  installs; on each report the Results label is the proof level, numbers
  count up as written (`ResultValue`: "200,000+", never en-IN "2,00,000+")
  and `ListingRecord` shows the listing, sourced and dated.
  `tests/unit/success.test.ts` pins the rules, including that every shown
  figure is one already on the mission's record. Store counts change:
  re-read before reusing.
- *4× the collections* (2026-10-29, later). Ali: "mappls shop/subscription
  gave a 80% less ops needed and 4x the collection." The 80% is now worded
  "80% less manual ops work" everywhere (it supersedes "80% more
  productive"; PROFILE.md records both dates), and "4× collections, vs the
  manual process" is new — a multiple, never the revenue amount. It leads
  Mappls Shop's results and signals (the galaxy HUD shows the first two),
  the /hire readout (it replaced ~40% faster dashboards there; the ledger
  keeps that one), the decisions evidence, the ledger and the résumé PDF
  (republished, one page). `lib/figures.ts` `magnitudeOf` now reads a
  trailing × as a change like %, so a ScaleRail never plots "4×" as a
  count of 4, and `lib/success.ts` takes magnitude and kind from it rather
  than parsing twice. The ledger's change bars cap at +100% (4× is +300%).
- *Say it is a portfolio before the flight* (2026-10-31). Ali: "no one can
  say it's my portfolio before we start at space … add skills acc to my
  projects, my education; my number of projects seem less." Measured
  first: the launch screen said only "SPACE OS · Mission Control for a
  curious builder"; the galaxy opener carried the name in grey mono caps.
  `content/portfolio.ts` `dossier()` COUNTS it from content — 31 projects
  (10 platforms + 4 lab = 14 products, 16 design pieces, 1 venture), each
  stack with how many projects used it (TypeScript 10, React 7, Mappls
  SDK 4…), the PM crafts in the matrix's order (UI/UX 7, PRDs 3,
  cross-team 6), design kinds, the degree — server-only, passed as props
  (the launch screen loads on every route; it must not import every
  report). `PortfolioDossier` replaces the launch screen's top-left mark: a
  text panel (legible where it crosses the ship's wing), counts counted
  up while the pad loads; ≤820px tall it drops the notes and "Now" and
  shows six stacks; on a phone it is compact (three stacks, UI/UX + PRDs,
  one-line degree) and the boot log and readout sub-line go (they ran
  under it). The galaxy opener: "Portfolio" leads the top strip (with the
  degree), the h1 is visible (the name, ≤245px so it ends before the lead
  ship), then the counts line (design → /studio, venture → /dumbmoney;
  it replaced "Also:") and one skills line. The lead ship sits in a band
  at ~45–64% of the height at every size, so the counts and skills must
  land BELOW it: the scroll hint and the skip are one row and the proof
  is one line on a desktop (`contain: inline-size`, or its width re-wraps
  the column). Checked at 1440×900, 1366×768, 1280×720, 375×812, 375×667:
  no overlap, mobile-uat clean, Skip removes the dossier with the screen.
  SUPERSEDED the same day by the landing below: the galaxy opener is back
  to its 2026-10-28 self (its h1 is an h2 now) and the launch screen's
  dossier is a title card — name, role, the three counts.
- *The landing* (2026-10-31). Ali: "a portfolio looking page related to
  space, my photo masked on me, then the next page continues what we
  have"; then "a 3D animated space version of me, futuristic, with mask";
  then "I don't like my image — a 3D animated image, downloading skills";
  and "red as the third colour". `PortfolioHero` is section zero of the
  home page, exactly one screen (min-height 100svh, the stage
  `min(80svh, 760px)`), above the flight, with the page's one h1 (the
  name). No `data-section`: it is leg 00, so the rail still counts 11.
  Left (cut back the same day — Ali: "make the UI better, too clustered"):
  kicker, name, role, pitch, four counts as an open row (no box; a
  hairline before each cell; a 4-column grid whose labels wrap, so a
  narrow column never drops a cell to its own line), one meta line
  (degree, school · "Now at" the org), and two boxed actions plus a plain
  "For recruiters →" link. The skill-chip rows and the "31 = …" sum are
  gone: the orbit (five skills now, lighter tags) and the toolkit below
  carry the skills, and an sr-only line says them. The readout is two
  lines ("Downloading skills ▬ 3/5 React" / the unmask hint). Right, the stage: a CSS planet limb (emerald
  atmosphere line, a red-hot terminator fading to amber), a halo, and the
  figure. **The figure is his avatar, never the studio headshot**
  (`ali-astronaut.webp`, 1199×1312: Ali's own AI 3D astronaut in a black suit
  with cyan lights; he sent it after rejecting the headshot). It came with
  a checkerboard PAINTED into an RGB file — `tools/cutout-checker.py`
  removes that (border-connected colourless-light flood → GrabCut → hole
  fill from a frame round the image, since hair touching the top edge split
  the background in two → crown pockets above the brow dropped → edges
  un-mixed against the square that was behind them). The avatar is the
  first paint (priority image), the whole figure without WebGL or motion,
  and what the download RESOLVES into: `HoloPortraitScene` samples it
  into ~19-36k points (by perf level), the alpha is the mask,
  depth is inferred (silhouette inflated by distance-to-edge, capped; a
  head dome found at the narrowest row; luminance relief), colour is the
  emerald ramp + 38% true colour, an emerald rim from the left and a red
  heat rim from the right, a visor band and glint across his glasses, a
  scan every 7 s, curls that fizz off the top. A dark silhouette plane
  (same alpha) keeps the CSS orbit's far half behind him. Arrival is
  "downloading": a scan plane rises from his chest over 3.4 s, he exists
  below it, and `HoloFigure` installs the seven orbit skills one by one
  (`data-install` + `--installed` on `.figure`, chips pop in) while
  `HoloReadout` counts "Downloading skills · 3/7 · React" → "Skills
  installed"; 0.9 s later `data-holo="resolved"` brings the avatar back
  over the points and the canvas stops for good (one sequence, then the
  image). After that the figure floats (7 s, paused off screen via
  `data-off`) and tilts a few degrees toward the mouse (`--tx`/`--ty`).
  (The baked hologram still, `holo-still.py`, was retired with the
  headshot.) **Then the helmet** (same day, Ali: "use this image as 1 and
  when someone hovers show the second image, but only the part where the
  mouse is"): the figure is `ali-masked.webp` (the same astronaut, face
  behind a black helmet; real alpha, 1199×1312 like the unmasked one, the
  two line up pixel for pixel — check a 50/50 blend before swapping either)
  and the hologram's source; `ali-astronaut.webp` is stacked on it as
  `.reveal`, cut to a soft circle at the pointer (`--mx`/`--my` and
  `data-peek` from HoloFigure; `--peek` is a registered `<length>` so the
  window eases open to `clamp(64px, 24cqw, 120px)` and shut). A mouse
  peeks while over the figure; a tap on him opens it where it lands until
  a tap elsewhere (a finger cannot hover, and a held finger is a scroll).
  The readout's last line says "Hover to unmask" / "Tap him to unmask" by
  `(hover: none)`. The orbit is CSS (two copies, back under the
  figure, front over it clipped to the near half; chips counter-rotate via
  the `rotate` property; `--i` of `--n`, five on a phone); it keeps
  turning at perf "low" — the landing's one loop, compositor-only — and
  pauses off screen. The figure box is sized in container units
  (`min(94cqh, 109.4cqw)` at the image's ratio — change both with the
  image) so the ring sits on his collar at every stage shape. Companion:
  the home plan was re-plotted (H 20217 with the toolkit; every waypoint
  kept its pixel offset from its section) with a landing station high
  right (0.4, 0.39, s 0.45), a toolkit pass (0.42, 0.38, s 0.4), and `galaxyPending`
  now waits only while `#arrival` is ON SCREEN (an observer; it used to
  hide the ship for 8 s on the landing). The galaxy's frameloop margin is
  0 and it is PRIMED — one frame once warm, then nothing until it scrolls
  in — because with the 20% margin it drew 60 fps (82 calls) under the
  landing: the landing ran 30 fps on the iGPU (`who-draws` probe:
  renderer.info.render.frame per renderer over 2 s).
- *The toolkit* (2026-10-31). Ali: "the tools I code with — React, React
  Native, Node.js, Figma, Illustrator — kinda use 3D logos in space
  theme." `Toolkit` is a band between the landing and the flight (still
  leg 00, no `data-section`): a corner label, "What I build with", and
  `ToolShelf` — ONE canvas (`ToolLogosScene`) of five logos built from
  geometry, not images (the React atom; the atom in a phone for React
  Native; Node's hexagon with "JS"; Figma's five extruded pieces; the
  Illustrator "Ai" tile), each over an emerald pad ring, lit emerald from
  the left and red from the right, warping in one by one on arrival
  (60% visible + 350 ms), atoms spinning, the rest swaying; the column
  under the pointer, or its label, lifts and faces you. Slot i sits over
  the i-th of five equal columns, so the server-rendered labels (name +
  what it is for, `content/toolkit.ts`) line up without measuring. No
  canvas under reduced motion or a software rasteriser: the labels show a
  flat CSS mark per tool instead. On phones the "what for" line goes (five
  columns of 335px ran the labels together).
- *The ace* (2026-10-31). Ali: "a quote I follow — jack of all trades,
  master of none, oftentimes better than the master of one — I need a 3D
  ace deck card for this." `AceCard` sits beside the toolkit's shelf (the
  band is a 2-column grid; one column under 900px): CSS 3D, no canvas — an
  obsidian card with an emerald foil edge, a foil ace of spades ("Jack of
  all trades" under the pip) whose sheen and glare follow the pointer
  (`--sx`, `--gx/--gy`; `--rx/--ry` tilt), floating (paused off screen).
  It turns over on hover, a tap, or Enter/Space (`data-turned`,
  `aria-pressed`) to the proverb's long form (`content/building.ts`
  `motto`; never attributed — it is pinned on Shakespeare and Franklin
  and neither wrote it). The faces are aria-hidden; the caption carries the
  quote for screen readers.
  **Redrawn the same day** (Ali: "make the card cooler"): the spade is a
  WINDOW into space — one SVG spade path, inline for the foil outline and
  indices, and as a data-URI `mask` on a div of CSS stars, an emerald
  nebula and an amber world with a ring — and depth is PARALLAX, not
  nested translateZ (a face with `overflow: hidden` flattens 3D): against
  the tilt the stars shift least, the world more, the foil outline most
  (`--sx/--sy`). A conic light runs round the 1.5px foil edge (spinning
  behind the opaque stock), a sheen band crosses every 6 s, a holographic
  mint/gold sheen and a glare follow the pointer; two face-down cards
  fanned underneath make it a deck; it is DEALT from above onto the deck on
  first arrival (`data-deal` pending → dealt once half of it is on screen,
  confirmed 350 ms later; dealt from the side, it sat past a phone's edge
  until then — mobile-uat). Hover now only tilts; a click/tap/Enter turns it (a hover
  flip meant a mouse never saw the front up close), and the quote is the
  visible caption too. Every loop is a compositor transform, paused off
  screen; none under reduced motion. Playwright's `locator.click()` waits
  for a stable element and the card never stops floating — click by
  coordinates in harnesses.
  The toolkit's logos are in the site's colours now, not the brands'
  (Ali: "the 3D icons in our colours"; `PALETTE` in ToolLogosScene):
  emerald rings and a mint core for the atoms, an emerald hexagon with
  ink "JS", Figma's pieces in mint/emerald/deep/green with its circle the
  one red-hot core (red is heat), gunmetal for the phone and the tile with
  an emerald rim and "Ai". The flat CSS fallbacks match.
- *Building now* (2026-10-31). Ali: "watchsensecrm.com, building this
  application" and "add web preview for WatchSense and DumbMoney".
  `Building` is a band after the toolkit (leg 00): each product as its live
  site in a browser window (chrome bar + address), turned slightly toward
  the middle; pointing at it turns it flat and scrolls the page through it
  (a 960×2100 capture in `public/previews/`, translateY to
  `calc(-100% + 100cqh)` over 9 s on the compositor), and it opens the real
  site. Under it: his part ("Building it" / "Founder & CPO"), the product's
  own one-line description, the links (and /dumbmoney). The captures are
  full-page Playwright shots of the live sites at 1440 wide, re-take them
  when the sites change. Nothing about WatchSense beyond the site's own
  words and "building it" is on file (PROFILE.md "Building now"). With the
  ace and this band the flight starts at 2086px: `HOME_PLAN` re-plotted
  (H 20928) with a high-right pass over each band.
  **Monochrome until looked at** (same day, Ali: "something on what I am
  building — monochromatic mask"): the previews were the only full-colour
  imagery on the home page. `PreviewWindow` (client) stacks two layers of
  the capture: `.mono`, the hologram treatment (greyscale multiplied onto
  emerald) on a MUTED gradient (#3ca880 → #1f7558 — the hologram's bright
  one turned a white page into a glaring slab; inverting instead turned
  WatchSense's dark hero into one) under scanlines and a vignette; and
  `.color`, true colour seen only through a lens under the pointer
  (`--lx/--ly`, `data-lens`, a registered `--lens` that eases open to
  `clamp(72px, 22cqw, 130px)`, a mint rim riding it). Both layers scroll
  together on hover. A phone resolves to colour as the window crosses the
  middle of the screen (scroll-driven opacity) — on a NAMED view timeline
  on the row (`--preview`): `view()` on the layer measured it against the
  window, whose `overflow: hidden` makes it a scroll container that never
  scrolls, and it sat at full colour everywhere. Any scroll-driven
  animation inside an overflow-hidden box needs the same.
- *The flow* (2026-10-31). Ali: "think about the flow of the entire
  website, make it easy for users — it's too complex", then "think like a
  pro for user flow". **This supersedes "Ten legs" and "Eleven legs"
  above.** Designed from the visitors backwards: a recruiter (30–90 s:
  who, what role, the résumé, a way in), a hiring manager (minutes: the
  work, whether it worked, the experience, how he thinks), a studio client
  (the design). Rules a pro applies, and this page now follows: answer
  the questions in the order they are asked, one section per question, a
  summary at home and the depth one link away (every section ends on its
  door), the same plain word for a place everywhere you navigate, no long
  forced sequence. Measured before → after (1440×900, production):
  24.3 → 14.2 screens desktop, 29.3 → 15.1 on a phone; 14 → 9 sections
  (7 stops); 75 → 40 links in the page; the flight 6,075 → 3,375px (the
  pin is `0.55` of a viewport per beat, was `1.15`; the 900 ms pacer still
  shows every world); Contact at screen 22 → 11.3. Résumé and Contact are
  on the first screen.
  The stops: **Intro** (`data-section="Intro"` on the landing; toolkit
  and building ride with it) → **Work** (the flight's opener introduces
  the section, not the person: "Selected work · N projects, one world at
  a time · see all projects →"; "Skip the flight" goes to `#debrief`) →
  **Results** (Singularity `more` → "The full ledger" /about#impact) →
  **Experience** (→ the full history) → **Design** (the dome only; the
  four projectors under it repeated four of its pieces) → **Case
  studies** (→ all case studies, essays, how I decide) → **Contact** (the
  pad: "Get in touch", Résumé, Experience). Section labels are
  "NN / Plain name"; the rail reads "Leg N / 07".
  Navigation: the Overview menu groups its sixteen pages by intent (Work
  · How I think · About me) with one running index — a flat numbered list
  of sixteen was choice overload; the footer and the galaxy's hub stars
  use the same plain names (Projects, Experience, Lab, Case Studies,
  Contact) — page headers keep their space names. The launch countdown is
  T−3 (was T−5). `HOME_PLAN` re-plotted (H 11859). Not done, Ali's call:
  folding /smaak into /studio (he asked for both), deleting the four
  unreferenced leg components.
- *The fax, redrawn* (2026-10-31). Ali: "make this look better". The
  sheet prints the real header and /hire's first three measured numbers
  (passed as `sheet`, the same array the Readout counts) over bars; the
  machine stands on a pad of rings, has a keypad, screws, an etched plate,
  vents and a status strip; the thermal head in the slot glows red while
  it prints and cools after, and the receive lamp is red (heat); the pass
  is an ID card — contact chip, a foil sheen that counter-moves with the
  drag, the magnetic stripe riding the groove — with a three-pulse chevron
  hint and a read head whose lamp goes emerald on a read, red on a miss.
- *The radio* (2026-11-01). Ali: "I need Back in Black in the bg to be
  played." This overrides the 2026-09-19 "do not add a soundtrack" — for
  this one track, opt-in. It is AC/DC's recording, so the site never hosts
  the audio: `Radio` (root layout) plays it through **Spotify's official
  embed** (Ali chose this over a royalty-free stand-in; full song for
  visitors signed in to Spotify, a 30-second preview otherwise) and Ali chose
  **"when they press play"** — nothing loads or sounds until asked. A music
  note in the dock and the phone bar (`RadioButton`, `space:radio`) mounts
  the iframe and opens a panel (bottom-right; above the tab bar on a phone);
  the visitor presses Spotify's play. Hide keeps it mounted, so the song
  survives client navigation; Stop unmounts it. The CSP gained exactly one
  line, `frame-src https://open.spotify.com`. Never self-host the MP3 or
  hide a YouTube player for its audio (copyright; YouTube's terms).
  The pre-push axe run found four serious failures in the 10-31 work, all
  fixed: the ace card, the Building preview windows and the inspection
  triggers had aria-labels that left out their visible text (WCAG 2.5.3) —
  they are named by a `visually-hidden` span now, since axe only checks
  controls that carry an aria-label; the scoreboard's "not owned" marks
  were faded to 0.55 on the tertiary grey (under 4.5:1); and the galaxy's
  hidden star-map buttons were sixteen invisible tab stops inside the home
  flight's aria-hidden field (`!flightControlled` now).
- *The reader's walk* (2026-11-12). Ali: "see the flaws in terms of ui/ux …
  make sure our website is seo optimised and aeo". Walked the home page
  section by section at 1440×900 and 375×812 on the production build (a
  scratch script: scroll to each `main section[id]`, wait, shoot) and
  measured where each call to action sits. What it found, all fixed:
  (1) **the dome box** — the dome canvas is `opacity: 0` until the scene's
  first drawn frame (`data-ready`); a never-drawn masked WebGL canvas was
  composited white on Ali's machine for the 10-15 s it warms. It mounts a
  viewport and a half early (`rootMargin: "150% 0px"`). (2) **Phone hero**:
  the figure took 455px and "See the work" / Résumé sat at y≈1004-1060 on an
  812px screen. Stage is `min(36svh, 320px)` below 768px and the actions
  come before the counts (`order`, visual only): both on the first screen
  at 812 and 667 tall. (3) **Contact had no contact**: the buttons were the
  last thing in the section, 1,108px below its top on a desktop, 1,389 on a
  phone. `Landing` renders `children` as `.doors` ABOVE the stage. (4)
  **Results showed no results on a phone**: `.masses` was `display: none`
  under 720px and the copy was `max-width: 50vw` (188px; the transcript
  wrapped a word a line over the disc). The numbers dock as a still
  two-column strip above the hole, the copy takes the width over a scrim.
  Rules of equal specificity: the phone overrides for `.mass` must come
  LAST in the file (the first attempt sat above the orbit rules and lost).
  (5) **The ship sat on the music note**: the radio button was added to the
  phone bar without a grid track, fell into the berth's column and pushed
  the berth to a second row. Five children, five tracks. (6) **Footer**:
  Navigation's fifteen links were one 720px column, the footer 1,245px;
  lists of eight or more run two columns from 1000px (909px now). (7) The
  home dome shows all fourteen pieces (ten made rings of five: three
  frames in the lens). (8) Copy that had drifted: "four bays lit" (the
  bays left on 10-31), "Four entries in the log" beside "7 roles" — a
  voice line must not carry a count. `HOME_PLAN` re-plotted (H 12481).
  **SEO/AEO**: the crawl was already clean (43 routes, schema on every
  page: Person+WebSite everywhere, FAQPage, ProfilePage, Article,
  CreativeWork, CollectionPage, Organization, BreadcrumbList; robots names
  the AI crawlers). Two tab titles claimed a title he does not hold
  ("…Ali Azam Kazmi, Product Manager" on /faq, "Resume — Product Manager"
  on /mission-history) — a title is a claim like any other; grep
  `"Product Manager"` in `src/app` metadata before shipping one.
  `/llms.txt` was a link list; it now leads with what an answer engine
  quotes — key facts, every measured result with its source, the roles,
  what he is building, plain page names with /hire first, and the FAQ's
  questions and answers in full — all read from the same content objects.
  The limit is unchanged from 10-24: discovery and authority (Search
  Console, Bing, a custom domain, links from his profiles) are Ali's.
- *The recruiter's path* (2026-11-12, later). Ali: "fix the ui and see how
  do HRs come more on my profile." First the honest answer, so nobody
  re-derives it: recruiters do not find a portfolio by browsing. The link
  reaches them from a LinkedIn profile or message, an application form, the
  résumé PDF, or a forward — so the site's job is to (a) unfurl well when
  the link is pasted, (b) put the action on the first screen it lands on,
  (c) be easy to pass on. Getting the link in front of them (LinkedIn
  headline / Featured, Naukri, Instahyre, Wellfound, Cutshort, every
  application) is Ali's. Measured on the production build and fixed:
  (1) **/hire promised "then the CV" and kept it at y=2997 on a desktop
  and y=4119 on a phone.** `PageHeader` takes `actions` (a row under the
  title and lede); /hire shows Résumé · Book a call · Email there, /contact
  shows Email me · Book a call · Résumé (its email had been an 8px canvas
  label, its first real button a screen and a half down). A page whose job
  is an action shows the action in its header. (2) `.pageComms + .section`
  — the transcript sits between every secondary header and its first
  section, so `.pageHeader + .section` never matched and each page opened
  on up to 10rem of nothing. (3) **/hire has its own share card**
  (`app/hire/opengraph-image.tsx`): name, positioning line, the role
  wanted, and the four numbers the page's readout counts, read from
  `results.ts`; the route no longer names the site cover in `openGraph`
  (a file-based image wins anyway). (4) "Forward this brief" in /hire's
  Next step: a `mailto:` with no recipient, the subject and body filled
  from the profile — a recruiter rarely decides alone. (5) The ship sat on
  the manifest's "Looking for" cell: every band of /hire is a full-width
  panel, so it flies `PAGE_PLAN_MARGIN` (right margin, above the rail,
  small). That took three builds, for a reason worth keeping: copy
  avoidance's `inFrame` filter (|x| ≤ 0.42) was applied to the plan's own
  station too, so any waypoint plotted past 0.42 — or wherever the
  Catmull-Rom spline bulges between two waypoints (up to +0.03 between two
  equal ones with distant neighbours) — was refused even when clear and the
  ship was sent back over the copy. `dx === 0` is always allowed now; the
  limit is for offsets. Home's toolkit/building waypoints came in to
  0.38-0.4 because they had been relying on being refused. (6) **The résumé PDF's contact lines were plain text**; the
  email, site (→ /hire), LinkedIn, GitHub, Behance and the footer's brief
  link are real links (`tools/resume/resume.html`, republished, one page).
  Not possible from here: Vercel Analytics (the MCP token has no team, so
  no referrer data), and UTM breakdowns need a paid plan.
- *The other pages, walked* (2026-11-13). Ali: "improve the ui". The same
  walk as 11-12, on ten secondary pages (a scratch script: metrics per
  route, first screens stitched into contact sheets at 1440 and 375, and
  the ship's position read 4 s after a wheel scroll stops). Found and fixed:
  (1) **Phone report rail was one unreadable strip.** `ReportNav` `.item`
  has `min-width: 36px` (the tap floor), which replaces the flex default of
  `auto`: in the phone scroller every item shrank to 36px and the labels
  overlapped ("BRIEFCONTEXTUSERSDISCOV…"). `flex: none` there. A
  `min-width` on a flex child is a shrink permission; pair it with
  `flex: none` in any scroller. (2) **A wireframe took a third of the first
  phone screen** on /hire, /faq, /writing, every essay, /decisions,
  /mission-history, /flight-data: `PageForm` (marked `data-pageform`) stood
  220px square between title and lede. Below 900px `.pageAside:has(
  [data-pageform])` lays it beside the lede at 96px. Holograms, drones, the
  satellite and the portrait keep the slot. (3) `.pager + .section`: 160px
  of nothing between a report's pager and its manifest. (4) **Two number
  formats.** `Counter`, `Bars` and `ScanReadout` grouped as en-IN
  ("2,00,000+" on /hire, /missions and the flight HUD) while the hero, the
  results, the share card and `ResultValue` wrote "200,000+". All en-US now;
  the 10-29 rule ("never en-IN") covers every counter. (5) **The ship
  settled on copy** on reports (on the sticky rail, "Discovery", for a
  fifth of the page), /missions (the scoreboard), /about (the loadout) and
  /faq (an answer): they fly `PAGE_PLAN_MARGIN` with /hire.
  `PAGE_PLAN_REPORT` is gone. Deck is /field-notes, /lab, /studio, /smaak,
  /flight-data; prose is the rest. Left alone, measured and fine: the
  254px before every footer (the footer's own margin; the horizon needs
  the run-in).
- *The résumé, for a Technical PM screen* (2026-11-16). Ali: "my resume
  looks clustered, make it better towards PM who knows tech."
  `tools/resume/resume.html` is ONE column now (applicant-tracking parsers
  scramble two-column layouts; the old page ran a 58mm sidebar beside 9pt
  text), in this order: name; the positioning line "Product Engineer
  moving into Technical PM · fleet, telematics & geospatial platforms" (a
  transition, never a title he holds); one contact row whose separators
  belong to the item after them, location on its own line; a three-line
  summary; a four-cell numbers strip (200,000+ users, 4× collections, 80%
  less manual ops work, ~40% faster dashboards, all from results.ts);
  then MapMyIndia as four PM-first bullets (Mappls Shop billing + the
  Admin Platform PRD, the Driver Safety PRD for InTouch with its prototype
  and per-distance scoring, the fleet-tracking product model, and
  engineering depth last as the proof); DumbMoney and Smaak.ux one bullet
  each; "Earlier" as one line; a two-column foot of short blocks (skills
  cut to what a PM screen reads, education, leadership, certifications,
  writing). Cut: "Selected shipped work" (it repeated the experience),
  the full client list, Play Store links, the Blockchain certificate,
  twenty-odd technologies. The Driver Safety and Admin Platform PRDs are
  PROFILE.md facts (product-level only; no prices, device counts or API
  contents). Check with `node tools/resume-build.mjs`, and look at
  `tools/shots/resume.png`: its overflow test passes even when the last
  block runs into the footer, so measure the gap above the footer too.
  Same day, later: Ali named his clients (Indian Oil, VinFast, Tata Power,
  Toyota Logistics, Telangana Government; "worked on data for TGSRTC") and
  Mappls Shop's **₹30 lakh+ collected since its 5 Oct 2026 launch**. Then:
  "don't add the exact number but play it with suspense". The amount
  appears NOWHERE, the PDF included (the site's Résumé button serves the
  same file, so a résumé-only figure would have been public anyway). The
  numbers strip shows a redaction bar, "₹ [redacted] · Mappls Shop revenue
  since launch. Ask me on the call." (the word "redacted" is real text,
  ink on ink, so a parser reads it); the bullet says the revenue "is better
  said out loud". The site still shows 4× and 80%.
  **SUPERSEDED the same day** (Ali, of the redaction bar: "this looks
  cheap … I need a résumé MAANG level with my projects in MMI"). The
  résumé is now in the big-tech format: centred name, positioning line,
  one contact row, a three-line summary, then MapMyIndia split into
  "Product ownership" (Mappls Shop, Admin Platform PRD, Driver Safety PRD,
  the fleet product model) and "Platforms shipped" (Vahan Shakti, Intouch
  and Locate, Indian Oil's Indane Yatra Mitra and GeoRTD, Toyota Logistics
  and TGSRTC, performance), each bullet led by the project in bold and the
  result first; an enterprise-clients line; DumbMoney and Smaak.ux with
  the title on the company line; internships in one line; education;
  skills, leadership and certifications as four lines. Black on white,
  rules under section headings, no colour, no numbers strip, no bar. The
  revenue is "now revenue-generating", never an amount and never a tease.
  Do not bring back a redaction bar or any graphic device.
  Then (Ali: "remove Locate … apply in product-based companies … what
  about Mappls Intouch and Indane Yatra Mitra … make the score 95 plus"):
  Locate is off the résumé (still on the site); the summary says B2B SaaS
  and "at product companies"; "customers", not "clients"; the sections are
  the five standard names an ATS looks for (Summary, Experience, Skills,
  Education, Certifications); MapMyIndia is "Product management" and
  "Products shipped", with Mappls Intouch and Indane Yatra Mitra named and
  linked to Google Play with their public listing figures (re-read
  2026-11-16: both 1K+ installs, Indane Yatra Mitra 4.5★ from 12 reviews;
  re-read before reusing). A scratch audit of the PDF text checks the
  sections, contact fields, an action verb on every bullet, a number on
  most, 18 PM keywords, no first person and the space above the page edge.
  The phone number (Ali gave it the same day) is on the résumé's contact
  line only, not on any site page; GitHub came off that line so it stays
  one row, and each item is `nowrap` (the LinkedIn URL had broken
  mid-word). No score is promised: each checker scores
  differently, most against a specific job description. The clients are one line under the MapMyIndia role.
- *Promoted: Associate Project Owner* (2026-11-17). Ali: "i was just
  promoted to associate project owner" and "I function as an associate
  product manager too, Mappls Shop is my owned product." The title is
  written exactly as he typed it, PROJECT Owner: asked whether his letter
  says Project or Product he did not answer, and claiming Product when the
  letter says Project fails a background check while the reverse only
  undersells. If he confirms "Product", it is one word in
  `profile.currentRole` and the résumé. Effective July 2026 (confirmed).
  `currentRole` drives every page (manifest, /contact, FAQ, author bio,
  llms.txt, JSON-LD jobTitle); tab titles say "Associate Project Owner,
  MapMyIndia"; the positioning line is "Product owner & engineer, fleet &
  geospatial products". "Associate Product Manager" describes the work
  ("functioning as"), never stands as the title. The résumé stacks the two
  titles under MapMyIndia with their dates, and "de facto" is gone. Same
  day: he owns THREE products — Mappls Shop, Mappls Intouch, Indane Yatra
  Mitra ("owned" on their résumé bullets, the experience entry, JSON-LD);
  the per-mission ownership matrix was left as the record of the work.
- *A PM-focused portfolio* (2026-11-17). Ali: "make the portfolio someone
  who's a PM and knows design and tech and UX and can ship products", then
  "now i want a pm focused portfolio". Product leads, and design, UX and
  engineering are its evidence. `profile.title` (the positioning line, every
  page) is "Product owner who designs, builds and ships"; tab titles "Ali
  Azam Kazmi — Product Owner · Design · Engineering" (a description of the
  work: he owns three products; the JOB title stays `currentRole`, exactly
  as his letter says). The landing's counts row is four disciplines, Product
  first — Product (products owned, `ownedProducts`), Design · UX (studio
  pieces), Engineering (products built), Shipped (the lead measured delta of
  an owned product, read from results.ts: 4×) — with "Owns Mappls Shop ·
  Mappls Intouch · Indane Yatra Mitra" under it; the 200,000+ moved into the
  role line. /hire's case is the same four, in that order. The galaxy
  opener's chip says "Product owner".
- *The white dome, again — a lost context* (2026-11-18). Ali, on `npm run
  dev`: the Design dome a solid white slab. Not the 11-12 bug (that canvas
  had never drawn): this one drew, then its WebGL context was LOST — a lost
  canvas under the dome's CSS mask composites white. Only under `next dev`
  (two renderers registered on one canvas: React's double mount tore down
  the first with forceContextLoss after the second took the same element);
  the production build keeps one healthy context. `DomeGalleryScene` now
  listens for `webglcontextlost`, tells the parent (`onLost` → `ready`
  false, so the canvas hides again) and remounts a NEW canvas (`key={gen}`),
  twice at most. A real GPU reset in production gets the same recovery.
  Checked in real Chrome on the dev server: context lost, dome redrawn.
- *The design, in Figma and on Community* (2026-11-18). Ali: "i want my
  portfolio design in figma", then "push the design to my community with
  proper seo". The file is "Ali Azam Kazmi — Portfolio (Space OS)" (key
  `Wm3CYNUnOqRc10z2Mgxmbj`, team "my personal work", Starter: 3 pages max),
  published at figma.com/community/file/1704871615577781966 (Portfolio
  templates; linked in `links` as "Figma Community", `work: true` keeps it
  out of the Person's sameAs). The Figma MCP hit the Starter call cap after
  the design system was built, so the screens come from a local plugin:
  `tools/figma-plugin/` — `code.js` builds 12 screens + cover + read-me +
  a "Live site" board from the file's own components/variables/styles (by
  name) and is re-runnable; `capture-shots.mjs` shoots production into
  `shots/` and bundles them into `plugin.js` (the manifest's main;
  `--bundle` re-bundles after editing code.js). Run it in the Figma
  DESKTOP app (Plugins → Development). Variable-bound paints drop an opacity
  set after binding — alpha lives in the variables.
- *Sunder Masala, credited properly* (2026-11-19). The live
  sundermasala.com footer says "Branding by Hue Cycle Labs"; Ali led
  creative and brand strategy there, and the team created the four
  characters (Sudha Ji, Ramesh Ji, Bunty, Pihu — trademarks of Sunder
  Spices). `studio.ts` now says exactly that (note: "Creative & brand
  strategy lead" — Ali asked, the same day, that the agency not be named:
  never write "Hue Cycle" anywhere public), kind is `brand`, the cover is the
  Behance case-study cover (`/studio/sunder-masala-case.webp`, dome texture
  baked alongside), and `behance` points at the case study — /studio's
  "Open on Behance", /smaak's bay ("Read the case study on Behance"), the
  inspection bay and the home dome all link it. The case-study boards are
  built from `tools/figma-plugin/sunder-boards.html`. Never credit the
  Sunder branding to Smaak.ux alone.
- *Drawn, not screenshotted* (2026-11-19). Ali: "tell the features, add
  graphs of features, what it's doing — we can't add images", and Intouch
  and Indane Yatra Mitra "not in the navbar". Three new missions from his
  files and two claude.ai chats he linked (PROFILE.md, "From Ali's claude.ai
  chats"): **Driver Safety** (VinFast, SM Green), **Contract Management
  Dashboard** (Tata Power) and **Device Communication Health** (Toyota
  Logistics), all `group: "client"`. `Mission.blueprint` renders a "How it
  works" section on the report (`Blueprint.tsx`): a feature grid, then
  diagrams of the product's LOGIC — `flow`, `bands`, `curve`, `matrix` —
  HTML, not SVG text, so it reflows on a phone; every caption says it is a
  model, never real data; amber for "over", no red. Mappls Intouch and
  Indane Yatra Mitra (owned) got blueprints too, and their listings were
  re-read 2026-11-16. `Mission.group` (owned · client · platform) drives
  `ProjectsMenu`: a "Projects 13" disclosure in the dock listing every
  mission. Never publish the internal API names, base URLs or vehicle
  numbers that are in those chats.
- *The vortex* (2026-11-23). Ali: "like a vortex — going through a circle,
  things rotating, and once the user clicks he can see the design." The
  dome's scene is replaced on home (Design) and /smaak by
  `VortexGalleryScene`: the same hologram plates (`Frame`, exported from
  DomeGalleryScene with an optional `fade` uniform) on a spiral down a
  looping tunnel of wireframe rings; the reader drifts forward, the spiral
  turns; drag spins and flies; hover or an index row lights a piece in true
  colour and brings it to the top. A click opens it full size in the
  inspection bay (`DomeGallery` renders its own bay; gallery slugs are
  `g-` prefixed; `GalleryItem.full` is the full-size image). The text index
  and every other contract (quietGL, WarmShaders, lost-context remount,
  pause off screen) are unchanged. Second pass the same day ("make it
  better"): a warm core glow at the tunnel's end (alpha follows the glow —
  an opaque alpha painted black squares over the page's sky), soft round
  light streaks (one Points draw, 160/360 by perf level), dashed rings that
  counter-rotate, plates that bank toward the axis and straighten when lit,
  a lens lean toward the mouse, and page scroll pushing the flight
  (scroll-signal velocity). 60 fps desktop and phone.
  Third pass ("let it finish — on scroll the vortex moves, once it's over
  then normal scrolling"): the stage is a scroll PIN. `.pin` is the stage
  height + 210vh (170svh on a phone), `.dome` is sticky and centred, and
  `DomeGallery` writes the reader's progress through the run (0..1) to a ref
  the scene reads each frame: one full pass down the tunnel from the pin's
  top to its end, damped, with a slow drift and any drag riding on top. No
  wheel hijack; the index follows as normal page. Reduced motion: no pin
  (the canvas never mounts). The hint sits on the stage and says "Scroll to
  fly through". `HOME_PLAN` re-plotted (H 13573): the ship holds high-left
  for the whole pin (two waypoints, 0.600 → 0.739).
  Fourth pass ("make it better"): a flight readout top-right of the stage
  ("Passing 07 / 14", the piece's title, a hairline track filled by `--p`
  as a compositor scaleX) — the scene reports the next piece ahead
  (`onPassing`, only on change). The run is tuned so the count reads 01 at
  the pin's top and 14 at its end: progress runs from -0.3 on the approach
  (the flight is already moving as the stage rises in), there is no drift
  until the pin holds, and the run is a loop minus 1.6 steps. Speed is felt:
  the flight's own velocity widens the lens up to +9°, swells and
  brightens the streaks; the light at the end opens over the last quarter
  of the run.
- *Analytics.* `@vercel/analytics` + `@vercel/speed-insights` in the root
  layout (no-ops off Vercel, no cookies). `main` is the deployment branch
  (fast-forwarded from `redesign/interactive` 2026-09-20).

**Page map (each page is a place).**
Home = seven stops (2026-10-31, the flow — supersedes the eleven legs): **Intro** (landing + toolkit + building) → **Work** (the flight) → **Results** (the black hole) → **Experience** (the route) → **Design** (the dome) → **Case studies** (drones) → **Contact** (touchdown). Operator, Hangar, the Impact ledger, Flight rules and Dispatches live on /about, /missions, /about#impact, /decisions and /writing; their components are unreferenced, not deleted. `/missions` = the hangar deck. `/studio` = the studio deck (Smaak.ux, freelance). `/smaak` = the studio — the site's own palette (the blue was withdrawn 2026-09-28), sassy copy, its own planet, client work only, with the dome gallery. `/lab` = the bench. `/field-notes` = the drone bay. `/decisions` = the flight rules (beacons on a route). `/about` = the operator (portrait matrix, transmissions). `/mission-history` = the flight log (dashed route, diamond waypoints). `/contact` = the open channel (the relay satellite). `/dumbmoney` = the venture (Founder & CPO). `/hire` = the recruiter brief. Mission reports open on a large hologram of the interface; notes open on the drone that carried them.

Context for Claude Code working in this repo. Read this first, every session.

---

## What this project is

Personal site for **Ali Azam Kazmi**, built as **SPACE OS** — an interactive personal operating system with a **Quiet Orbit** design aesthetic, aimed at landing **Product Management / Product roles**.

- **North Star:** Mission Control for a curious builder.
- **One-Sentence Pitch:** "Give me a problem. I'll figure out what to do next."
- **Positioning:** This is NOT a generic developer/PM portfolio or a sci-fi game menu. It is an editorial workspace demonstrating product thinking, UX judgment, and execution.

---

## MCP & AI Skill Execution Protocol (STRICT WORKFLOW)

When implementing UI, components, or feature branches, follow this 4-step MCP execution loop:

1. **Context Discovery (Read First):**
   - Query `PROFILE.md` for factual data before writing copy. Never invent metrics — unverified values must stay as the `DRAFT` marker from `src/content/types.ts`.
   - Read `DESIGN_DIRECTION.md` before any visual work. It is the current visual authority and supersedes the older "Quiet Orbit" guidance wherever they disagree.
   - Inspect existing components in `src/components/` (and `src/components/space/` for anything 3D) before creating new ones. Re-use tokens and modular elements. There is no `src/once-ui/` in this repo — that path was in these instructions for a long time and sent sessions looking for a directory that has never existed.

2. **UI Architectural Planning (Plan Before Coding):**
   - For any UI build, define the DOM tree, layout grid structure, SCSS module approach, and state boundaries before writing code.
   - Strictly declare typography scale and grid spacing before generating component styling.

3. **Code Generation & Token Adherence:**
   - Write semantic HTML5 tags (`<header>`, `<main>`, `<section>`, `<article>`, `<nav>`).
   - Use CSS Grid / Flexbox with precise pixel/rem gap tokens instead of arbitrary wrapper margins.
   - Use SCSS modules with BEM or clean functional naming. Rely on the custom properties in `src/styles/tokens.scss` (imported via `@use "../styles/tokens.scss" as *`), not on hardcoded values.

4. **Self-Verification Checklist:**
   - Does this component look like generic SaaS? If YES -> square the corners, drop the shadow, make the fill translucent so the starfield reads through. Panels, not cards.
   - Is text immediately readable without client-side JS? If NO -> fix SSR/LCP rendering.
   - Is anything 3D a smooth shaded ball, a lathe form, or a billboarded image? If YES -> replace with faceted geometry (see DESIGN_DIRECTION.md, "Geometry over blobs").
   - Does any motion read scroll directly instead of damping toward it in a frame loop? If YES -> route it through `src/lib/scroll-signal.ts`.
   - Is Three.js reachable from the first-paint bundle? If YES -> dynamic-import it behind idle/intersection.

---

## UI/UX Engineering Rules (Preventing "Sloppy Design")

### Color Palette & Token Rules
> Palette is **black with emerald** (set 2026-09-12, matched to the
> footer horizon wireframe Ali picked out): a neutral black ground,
> **mint → emerald → deep green** as the ambient family, and **emerald** as the
> signal colour. Three palettes were tried and rejected the same week — the
> original mint-teal (`#22D0B2`, generic tech), red (alarm state), and a
> Carina gold/teal (looked good, Ali preferred the emerald). Do not drift.
>
> **Update 2026-09-14 — a warm second family is in.** Ali pointed at a
> planet-menu reference and said monochrome is not always nice: the galaxy
> now runs warm-to-cool (amber-white core, gold ring, emerald arms, cold blue
> outskirts) and the bodies are procedural planets — amber/ochre gas giants
> for hubs, blue-green rocky worlds for missions. Amber is for the *field*
> (planets, dust, the core); UI chrome, type and CTAs stay emerald.
>
> **Planets are photographic, not painted (2026-09-14, later the same day).**
> `src/components/space/planetShader.ts` owns a colour pipeline (ACES →
> sRGB → exponential fog) that planet, atmosphere and ring shaders all
> share; the renderer's tone mapping is bypassed by ShaderMaterial, so this
> is the only place bodies get their look. Rules that came out of the
> "does it even look real" pass: one sun (the galactic core), direction
> computed **per body** not per vertex; albedos are muted real-world values
> (beige/tan giants, dark oceans, olive/grey land) — saturation comes from
> the warm sun and cool bounce, never the paint; only `hub-missions` has a
> ring (`PlanetLook.ring`), because a ring on every giant is a toy. Do not
> hand a body a `#ff…` colour or add rings "for variety".
>
> **Scenes, not instruments (2026-09-14, evening).** Ali's read: the flow
> was five wireframe instruments and no *place*. Three scenes now carry
> the home page and each has a job — `Singularity` (ray-marched black hole
> above the results ledger: "every result has mass"), `Starship` (the
> operator's ship flying lead in the mission flight, lit by the core, PBR
> with a procedural room env-map and a panel-line shader injected via
> `onBeforeCompile`), and `Visitor` (a saucer that beams onto the
> open-channel CTA; the one joke on the site, keep it the only one).
> Worlds and ships are photoreal; the remaining instruments stay wireframe.
> Do not add a fourth "character" without cutting an instrument first.
>
> **Object vocabulary (2026-09-15).** Ali set it: *projects are holograms,
> case studies are drones.* `Hologram` (emitter disc → light cone →
> screen-blended plate of the cover, scanlines, chromatic ghosts, pointer
> tilt) is how a mission or lab entry's interface is shown on an index —
> `/missions` rows and the `/lab` gallery. `Drone` (shaded SVG quadcopter,
> blurred rotors, nav lights, spotlight, the cover slung beneath on cables)
> carries each field note on `/field-notes`. Field notes ARE the case
> studies (Flipkart discovery, Uber retention…); missions are the projects.
> Don't put a plain thumbnail back on either index, and don't swap the
> mapping.
>
> **Home flow (2026-09-15).** Flight (01, galaxy + HUD) → Signals readout →
> Ticker → Hangar (02, non-featured missions as holograms) → Singularity
> (results field) → Impact (03) → Operator (04) → Operating loop (05) →
> Field notes / Drone bay (06, three case studies) → Open channel (07, the
> Visitor). FleetDock, OrbitNav, Fragments and MissionSequence were deleted
> — they showed projects as blips and polygons, against the vocabulary.
> `GravityGrid` survives only on /contact.
>
> **Content and SEO (2026-09-15).** The six field notes are written (ported
> from the old site's MDX, rewritten in this voice). The originals carried
> survey percentages and "impact projections" with no source; those were
> cut on purpose and each note ends with "What I would measure" instead.
> Do not put unsourced numbers back. Mission reports are filled from the
> old write-ups + PROFILE.md; the three ACTIVE missions keep a DRAFT
> Outcome until Ali supplies measured results. `src/lib/seo.ts` owns all
> JSON-LD (Person, WebSite, ProfilePage, CreativeWork, Article,
> BreadcrumbList); `app/opengraph-image.tsx` generates the share card;
> mission and note pages use their cover as OG image. Body text supports a
> `## ` subhead prefix (ui.tsx `Body`).
>
> **The journey (2026-09-15, later).** Ali: holograms without card
> containers; the ship travels with you; a space cursor; robots.
> `ShipModel` is the one ship (clearcoat painted hull, framed canopy,
> nozzle rings, thrust-scaled exhaust); `Starship` flies it lead in the
> galaxy, `Companion` (layout-level, fixed, click-through canvas) flies it
> low-right on every route, nose dipping with scroll, engines burning with
> speed, lunging on `space:warp`, yielding while the galaxy flight is live
> (heartbeat: `cameraFocus.tick`). `CometCursor` is now a reticle — arcs
> free, corner brackets locked on interactive targets, tail, click ring —
> and hides the native cursor via `html.has-reticle`. `RobotGuide` (K-7)
> hovers beside projector rows (Hangar, Lab), turns toward and reads
> whatever `[data-bay]` you hover. Holograms stand on open floor (Hangar
> `.cell`, `ui.projectorCell`): no panels around projected things.
>
> **Depth is the lens and the occluders, not the shaders (2026-09-15).**
> Ali: "no meteors, no shadows, nothing". The answer was never more
> in-shader tricks. `Cinematic.tsx` is the lens — a postprocessing
> composer with Bloom (threshold 0.88, so only the core, plumes and ocean
> glint bloom), DepthOfField on `cameraFocus.dist` (subject sharp in
> flight, aperture closed on the map) and light chromatic aberration.
> `AsteroidField.tsx` is the occluder set — two instanced belts of lit,
> tumbling rocks plus three detailed passers that cross the frame in
> flight. `Nebula.tsx` is the far background (six faint procedural
> clouds). `ShootingStars.tsx` is the sky being alive. The core is one
> warm `pointLight` (inverse-square) and ambient stays at 0.22 so a rock
> has a dark side. Dust inside 2.6 units of the lens fades (`vNear`). Do
> not fake depth in object shaders again; adjust the composer.
>
> **One world (2026-09-15, night).** The ship and the star field are
> coupled through `shipState.ts`: Companion publishes screen position,
> velocity and thrust; DeepSpace pans against the ship's motion and draws
> warp streaks whose vanishing point is the ship while it burns. The
> companion flies a path with scroll progress (right → left → right),
> banks into it, dips with scroll direction, barrel-rolls on a hard flick.
> Drones in the Drone bay fly in one by one (staggered `animation-range`
> on `view()`), the title rides on the crate (`Drone` `label`/`sub`), no
> panels. `RobotGuide` flies in on arrival and types its line. Verify the
> galaxy with an ELEMENT screenshot of `canvas[data-engine]` — full-page
> shots under SwiftShader can land before the first composed frame and
> look black; two "fixes" were chased for that ghost before this note.
>
> **Performance budget (2026-09-15, late).** Ali: "too much lag". Rules
> that came out of it, do not undo them: `src/lib/perf.ts` decides a
> level (high/medium/low) from cores/memory/pointer and an fps probe fed
> by DeepSpace (`reportFrame`); it steps down once and remembers in
> localStorage `space-os:perf`. Cinematic: Bloom on medium+, DoF only on
> high at half res, no MSAA in the composer, gone on low. Galaxy dpr cap
> 1.35; Companion is `frameloop="demand"` at dpr 1 (30fps idle, 60 when
> scrolling, 20 behind a heavy scene); DeepSpace dpr ≤1.25, half-rate
> unless high; CometCursor clears a dirty rect, dpr 1. **No
> `backdrop-filter` anywhere that sits over a live canvas or scrolls**
> (flight HUD, nav dock, galaxy panels — all removed), no `filter: blur`
> or animated `drop-shadow`, no `mix-blend-mode` on full-viewport layers.
> The ship (`ShipModel`) is now a faceted blended-wing airframe in
> gunmetal — planform shapes extruded with bevels — not a white lathe.
>
> **Emerald is both signal and ambient, so hierarchy does the work.** The
> brightest emerald (`--accent`) marks the one primary accent event per screen
> (headline phrase, primary CTA, live status, the hub star). Everything
> ambient — glows, spotlights, panel edges, orbit strokes, hover washes,
> galaxy dust, starfield — uses the same hue at low alpha (`rgba(52,211,153,α)`)
> so it recedes. Every panel must have a visible edge at rest — the hairlines
> were raised for this ground on purpose; do not dim them back to 8%.

- **Primary Background:** `#060606` (Black. Shades of black only — a blue/indigo cast was tried on 2026-09-12 and rejected; surfaces must stay neutral.)
- **Secondary Surface:** `#0D0D0D` (Low-contrast card/panel fill); raised `#151515`
- **Hairline Borders:** `rgba(190,230,215,0.11)` (`--line`) / `0.22` (`--line-strong`). Panel edges use the emerald-lit gradient (`--panel-edge`). Gradient and accent-lit borders are allowed where they carry state (hover, active, focus); they must not be permanently animated on idle content.
- **Text Primary:** `#F2F5F8`
- **Text Muted:** `#8E9AA8`
- **Dimmed Text:** `#5B6674`
- **Ambient / Nebula:** mint `#8AF0C8` · emerald `#2FBF8A` · deep green `#0F3B2E`; a cool cyan `#5FCFC0` is reserved for the Lab kind, indigo `#9A8FD6` for Field notes.
- **Accent Signal:** `#3CDD9E` (Emerald; bright variant `#8AF0C8`) — governed by HIERARCHY, not headcount. One primary accent event per screen (the thing the eye lands on first); everything else in accent is subordinate — dimmer or smaller. Glows, orbital paths, rim light, headline emphasis and large buttons are all fair game. Still banned for legibility, not taste: accent as body-copy colour, and accent text on an accent fill. Keep readable text above 4.5:1 against `#07090F`.
  - *(The former "maximum 3 instances per screen" rule is withdrawn — see DESIGN_DIRECTION.md.)*

### Layout & Component Design
- **1px Grid Separators:** Instead of heavy cards with `border-radius: 16px` and shadows, build instrument panels using CSS Grid background separators:
  ```scss
  .gridContainer {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1px;
    background-color: #1a1a1a; // Generates razor-thin hairline grid borders
  }
  .gridCell {
    background-color: #0b0b0b;
    padding: 1.75rem 1.5rem;
  }- *Product work since March 2025* (2026-12-14). Ali: "i joined as a
  developer but working like a pm since the beginning", "i have been like a
  pm since march 2025", "officially it was july". Official titles keep their
  official dates (Associate Software Developer Sep 2024 – Jul 2026,
  Associate Project Owner Jul 2026 – present); March 2025 is written as work
  done under the developer title, never as a title start (background checks
  go by the letter). Changed: the MapMyIndia experience entry, the FAQ
  answer that said "two years under an engineering title", the JSON-LD
  description, and the résumé (one company block with both titles, then
  "Product management" and "Products shipped"). The public PDF in this
  commit was rendered from a Word version with LibreOffice (no Chromium in
  that session); `node tools/resume-build.mjs` renders the HTML twin.

*Résumé skills for ATS* (2026-12-14): Ali listed his stack as "vibe coder, next.js, react native, angular, angular ionic, node.js, sql, flutter, react vite" and wants an average ATS score of 85+. Skills now name them in the forms ATS matches: Next.js, React (Vite), React Native, Angular, Ionic (Angular), Flutter, and "AI-assisted development and prototyping (vibe coding)". Product line gained requirements gathering, release planning and B2B SaaS, all evidenced in the Experience bullets. A/B testing and analytics tools stay off: not evidenced.

*PM-first front door, for reach* (2026-12-14). Ali rated the live site 7/10 with us and asked: "UPDATE THE WEBSITE CONTENT AND FLOW MAKE IT 9 WE NEED MORE REACH". Changed:
- The launch countdown no longer gates a first visit; it plays only with `?launch` or the palette's replay. A recruiter lands on the hero, not a hold-to-launch screen.
- New "Product work" section (`LeadCase`, `src/content/lead-case.ts`) right after the hero: Mappls Shop as problem → what I did → result (4× collections, 80% less manual ops, 6,500+ users since the Oct 2026 launch), then Intouch, IOCL GeoRTD, Indane Yatra Mitra, MyKids and the Cars24 auto-emailer as a list. Facts from PROFILE.md answers only; the revenue amount stays off.
- Selected work now leads with Mappls Shop (`FEATURED_ORDER`), not the Technician App.
- Mappls Shop is B2C with 6,500+ users (was "30+ users" and "B2B SaaS billing admin").
- A/B testing and competitive analysis removed from skills, keywords and JSON-LD: not evidenced. Replaced with sprint planning and requirements gathering.
- `lookingFor` is "Associate Product Manager and Product Manager roles"; the hero says "Open to …".
- Titles, descriptions and the OG card lead with "Product Manager Portfolio", the current title and the Mappls Shop numbers, so search results and link previews read as a PM, not a space game.

## 2026-12-14 — A way in for freelance clients, and the studio as one entity

Ali: "I need more visibility on my website" and "I do freelance too". The site is still not findable by name in search; the 2026-10-24 diagnosis holds (discovery and authority, not markup), so the levers are mostly his: Search Console, Bing Webmaster Tools, a custom domain, and links from his own profiles. Site-side, three small changes:
- Hero: a quiet "Freelance design →" text link to /smaak after "For recruiters", so a client has a way in from the first screen without the hero stopping reading PM first.
- Smaak.ux Organization JSON-LD gets an absolute url and an @id (`/smaak#studio`); the Person's affiliation points at the same @id, so engines read the studio and its founder as one linked pair. The url was relative before, which JSON-LD does not resolve.
- /contact's description names design projects with Smaak.ux as well as PM roles, since the studio page's "Start something" lands there.
Still open: /studio and /smaak list the same clients and compete for the same searches; merging them is Ali's call.
- Later the same day, Ali listed what the studio sells: "Smaak.ux WEBSITES CODES SOFTWARE LOGOS POSTERS BRAND IDENTITY BRAND GUIDELINES GRAPHIC DESIGN TSHIRT DESIGN". These live in `studio.services` (PROFILE.md has the line), show as tags under the /smaak intro, go into the Organization's `makesOffer`, and widen /smaak's description and keywords. The hero link now reads "Freelance work" since the offer is more than design.
- Then Ali: "in nice graphics, plus my work is there on Behance and Figma". The tags became a Services section on /smaak, ahead of the vortex gallery: eight panel tiles (`studioServices` in content/studio.ts), each with a real piece of his as its picture and a link to that piece on Behance, the code on GitHub, or /contact for T-shirt samples. Code and T-shirt design have no piece on file, so they get a drawn glyph rather than a borrowed picture. The section note links his Figma profile.

*Found, read, contacted* (2026-12-16). Ali: "I don't see the response I want … visibility", and no new content on maps, mapping companies or logistics, naming none. Name search surfaced only /about, with its pre-Space-OS headline: Google's copy is stale, so recrawl (Search Console, Ali's login) matters more than markup. Changed, and the rule each leaves:
- Titles ≤62 characters, snippets 70-155 with no "…" (home was 83, /contact 224). `describe()` in seo.ts keeps whole sentences; a piece whose `line` is too long takes a hand-written `description`. Teardown titles say "Product Case Study" (`caseStudyTitle`).
- /field-notes is the one page for case studies: his own (DumbMoney included), AI case studies (any `kind: "case study"` hosted under /writing lists itself), then teardowns. `CaseStudyIndex` takes rows, not missions.
- An entry without a cover gets its own share card, `/og/<kind>/<slug>`; never the home card.
- The hero button goes to the lead case, not past it, and contact is on the first screen (#10). `AuthorBio` closes every article with the role he wants, résumé and call link: search readers land on articles, not the front door.
- Never type a project count: the site said "ten" with thirteen live. The FAQ reads its counts from `analytics.ts`.
- `CONTENT_DATE` in sitemap.ts had sat at 15 Oct through two months of edits. Bump it with any copy change, then run `node tools/indexnow.mjs` after deploy.

*The toolkit is 3D from first paint* (2026-12-16). Ali: "the icons are still 2D." The flat CSS marks were the LOADING state: every visitor saw them until the canvas mounted (4.5 s in his Chrome), then an empty shelf while the shaders compiled. Flat marks and the warp-in are gone. `public/toolkit/*.webp`, rendered from the real scene by `tools/toolkit-stills.mjs`, hold the shelf until the canvas has drawn its first frame in the same pose (`OPENING`), and for good with no WebGL, a lost context or no script. Change a logo, the lights or `OPENING`: re-run the tool. When someone says a scene is missing or flat, look at the first seconds of a load, not only the settled page.
