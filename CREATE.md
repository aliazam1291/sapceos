# How to create things on this site

Find what you want to do, open the file it names, copy the entry that is
already there and change the words. Or tell Claude which heading you want
and give it the facts.

Three files to know: `CREATE.md` (this one), `JOURNEY.md` (your story, as the
home page tells it) and `WORKLOG.md` (what has been done, and why).

## See the site on your laptop

Run this in the project folder, then open <http://localhost:3211>.

```powershell
npm run dev -- -p 3211
```

Save a file and the page updates by itself.

## Change your story

Open `JOURNEY.md` and edit the words. A new stop looks like this:

```md
## Oct 2026 | Mappls Shop goes live

Renewals were billed by hand. Now customers renew and pay for themselves.

**4×** collections, compared with the manual process

[How I did it](/missions/mappls-shop-admin)
```

The number and the link are optional.

## Change your details

`src/content/profile.ts` holds your title, the roles you want, jobs, studies,
certificates, skills and links. The pages, Juno and the search listing read
them from there. Put the fact in `PROFILE.md` too.

Your résumé is separate. Edit `tools/resume/resume.html`, then run the first
line to check it and the second to replace the PDF on the site.

```powershell
node tools/resume-build.mjs
```

```powershell
$env:PUBLISH=1; node tools/resume-build.mjs; $env:PUBLISH=$null
```

## Add something new

| What | File | Good to know |
|---|---|---|
| An article or guide | `src/content/writing.ts` | `status: "draft"` keeps it off the live site until you are ready |
| A case study of someone's app | `src/content/field-notes.ts` | Say what you would measure, never a made-up result |
| A product you worked on | `src/content/missions.ts` | Results need a real number with a source |
| An experiment | `src/content/lab.ts` | Needs a cover, or the tests fail |
| Design work | `src/content/studio.ts` | Describe what was made, and your part in it |
| An answer for Juno | `src/content/juno-brain.ts` | Juno only says what is written here |
| A light on the planet | `src/content/places.ts` | For main pages only |

A free tool also needs its own working page, so ask Claude to build that.

## Make a cover

Each cover is a small 3D scene with one idea. The scenes are in
`src/components/covers/scenes.ts`. Copy a row, give it the same id as the page's web
address, and build the idea from the shapes there (box, ball, tube, letters).

Shoot it (put your id in place of `linear-vs-jira`):

```powershell
node tools/covers3d.mjs linear-vs-jira
```

Then make the small copies for the rings:

```powershell
node tools/ring-textures.mjs
```

The picture lands in `public/covers`. Point the page at it with
`cover: "/covers/your-id.webp"`.

## Check it

```powershell
npm test
```

This catches missing pictures, broken links and unfinished text.

## Put it online

1. Push to a review branch. That makes a preview link and leaves the live site alone.
2. Look at the preview on a laptop and a phone.
3. When you are happy, merge it into `main`. That is what updates the live site.

If the words changed, set today's date in `CONTENT_DATE` in `src/app/sitemap.ts`
so Google knows to look again.

## Next steps and enhancements

Written on 3 January 2027, after using each part the way a visitor would.
Ticked items are built; the rest are still to do.

**The direction:** you fly through my work instead of reading a list of it. The
jet, Juno, the map and the buttons should all feel like one aircraft. A busy
recruiter must still reach the résumé in one click.

### 1. A better chatbot (Juno)

What was wrong, from asking Juno 30 ordinary questions:

- Six got no answer, among them "does he know SQL" and "what did he do at MapMyIndia".
- Some got the wrong one. "Show me a case study" talks about education. "Can you build me a website" talks about WatchSense.
- Juno forgets the last question, so "tell me more" goes nowhere.

What to build:

- [x] Answers for every job, product, skill and case study on the site, and a test that asks at least 100 real questions.
- [x] Follow-ups: "tell me more", "what was the result", "show me".
- [x] Replies that show things: a cover, a number, a button, not only a line of text.
- [x] Juno knows which page you are on and offers a question about it.
- [x] Juno can take you places: "show me the design work" flies you there.
- [x] A recruiter mode: role, proof, résumé and a call in four taps.
- [x] When there is no answer, say so and offer to email me the question.

To add an answer, add a row in `src/content/juno-brain.ts`. A new project,
article or tool needs nothing: Juno learns it from its own file. If Juno gets a
question wrong, add it to `tests/unit/juno.test.ts` first, then fix it.

A choice for later: a paid AI model would let Juno talk freely. It costs money
for every chat and must still be held to the facts on this site.

### 2. A better jet game

What is wrong today: you fly in one place while the jets come to you, every
jet behaves much the same, and the sky hardly changes.

**First: mountains and space are not in the game yet.** The home page has both.
The game is clouds from start to end. One place for each wave:

- [ ] Wave 1, Products: above the clouds, as now.
- [ ] Wave 2, Case studies: between snowy mountains. Fly the valley and do not hit the rock.
- [ ] Wave 3, Free tools: climb until the sky turns black and the stars come out.
- [ ] Wave 4, Design: in orbit, with the Earth below, the moon ahead and drifting rocks to dodge.
- [ ] The big mess: the last fight, in front of the moon.
- [ ] You fly the climb from one place to the next, with Juno talking you through it.
- [ ] Solid mountains. The ones on the site now (`src/components/world/Mountains.tsx`) are a flat picture, so they cannot be flown between.
- [ ] Still smooth on this laptop and on a phone.

Then the enhancements:

- [ ] Different enemies: fast ones, armoured ones, groups, and a real boss for each wave.
- [ ] Moves worth learning: a barrel roll that dodges, a boost, missiles that lock on.
- [ ] Bigger hits: better explosions, smoke, a moment of slow motion, camera shake.
- [ ] Score, combos, medals, and a card of your result to share.
- [ ] Each jet you bring down shows the problem, what I did and the result, and is kept in a collection.
- [ ] Simple on a phone: one thumb flies, the jet fires by itself.
- [ ] A thirty-second version for people in a hurry.

### 3. Make the game easy to find

What is wrong today: in the menu it is one small word, "Play". On the home page
it is a button and a card a long way down.

- [x] A jet button in the menu that moves when you point at it.
- [ ] A short playable piece of the game on the home page, high up.
- [ ] Its own picture when the link is shared, showing the jet and the score.
- [ ] "Beat my score" links to send to friends.
- [ ] Links from my other profiles: LinkedIn Featured, the GitHub page, Behance. Only I can add those.

### 4. A better menu bar

What is wrong today: eleven things in one row, all the same weight, so nothing
stands out.

- [x] Five at most: Work, Design, Writing, About, Play. The rest go in the map.
- [x] Opening Work shows the real covers, with the result of each.
- [x] One clear main button for recruiters.
- [x] A marker that slides to the page you are on, and a thin line for how far you have read.
- [x] On a phone: a bar at the bottom, in reach of a thumb.

### 5. Buttons, cards and sections that respond

- [x] Cards tilt toward the pointer and the light moves across them.
- [x] The object on a cover moves when you point at it. You can also spin it, throw its pieces and take it apart.
- [x] Buttons pull gently toward the pointer and give when pressed.
- [x] Numbers count up once, when you reach them.
- [ ] Before and after sliders in the case studies.
- [ ] Moving between pages feels like flying, with no blank moment.
- [ ] Small sounds, off until someone turns them on.

Every one of these must work by keyboard and touch, stay still for people who
ask for less motion, and keep pages smooth on this laptop.

### The order to do it in

1. Juno's answers and the menu bar. Recruiters use these first.
2. Make the game easy to find.
3. The game itself, mountains and space first. This is the biggest piece.
4. Cards, buttons and page changes.

It is finished when Juno gives a right or honest answer to all 100 questions,
a new visitor finds the résumé within ten seconds and the game within thirty,
and every test still passes.

## House rules

- Facts only. No invented numbers, and no amount of money.
- Your title exactly as your letter has it: Associate Project Owner.
- Client and company products: the problem, your approach and the result. No internal screens or details.
- Nothing that belongs to someone else: no film names, characters or music files.
- One idea per page, one idea per cover, plain words.
