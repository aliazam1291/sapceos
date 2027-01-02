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
`tools/covers3d/scenes.ts`. Copy a row, give it the same id as the page's web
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

## House rules

- Facts only. No invented numbers, and no amount of money.
- Your title exactly as your letter has it: Associate Project Owner.
- Client and company products: the problem, your approach and the result. No internal screens or details.
- Nothing that belongs to someone else: no film names, characters or music files.
- One idea per page, one idea per cover, plain words.
