# Chakh-Naa website

The website for Chakh-Naa, bhujia in a can that pours.

The site follows one design direction, called Sawari: a single painted scroll that travels sideways on wide screens and downward on phones. Two documents govern everything in this repository. Read them before changing anything.

- The Sawari design system: `docs/design/sawari-design-system.pdf` (live copy: https://claude.ai/artifact/TgtdfDMZ44pHeWh6vtiNye)
- The build proposal: `docs/design/build-proposal.pdf` (live copy: https://claude.ai/artifact/TtbBCZsBFjt4ehgCAFzGVj)

The live copies are the source of truth. The PDFs are snapshots: the design system's was taken on 26 December 2026, the build proposal's on 25 December 2026.

## Running it

Needs Node 22.

```
npm install
npm run dev
```

`npm run dev` first cuts the pictures in `art/` into the sizes the site serves, then starts the site on http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Cut pictures, start the development server |
| `npm run build` | Cut pictures, build the static site into `out/` |
| `npm run review` | Cut pictures, build a review copy into `review/`. See "Looking at it before launch" |
| `node tools/serve-out.mjs` | Serve the built site in `out/` on http://localhost:4173. `node tools/serve-out.mjs 4174 review` serves the review copy on http://localhost:4174 |
| `npm run pictures` | Cut pictures only. Add `-- --stand-ins` to list every stand-in |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Unit tests for the scroll arithmetic and the form rules |
| `npm run test:browser` | Build the site and the review copy, then run the browser checks in Chrome, including an accessibility scan |
| `node tests/browser/shoot.mjs` | Screenshot the homepage at every size into `tests/browser/shots/`. Add `--states` for the map, a tapped can and the ticket |

The browser checks and the screenshots need Google Chrome on the machine.

## What is built

The homepage, on the `homepage` branch: five scenes, the founders, the hem and the border. No other page exists yet, so the border's second button, Stock it, is drawn disabled. It becomes a link when `site.built.stockIt` in `content/site.ts` is turned on.

## Two layouts

A window at least 700 px wide and 540 px tall, landscape, with motion allowed, gets the wide layout: the page still scrolls down, and the painting travels sideways. That covers every laptop window, including a small one with a bookmarks bar showing, and a window that shares the screen with another. Every other window gets the downward layout, where the five scenes are stacked: phones, upright tablets, and anyone who has asked for less motion. The class `wide` on `<html>` says which one is in use. It is set by a short script in `app/layout.tsx` before the first paint.

The painting is drawn for a stage about 550 px tall or more. On a shorter stage the slips, the tags and their words shrink in step with the picture (`app/globals.css`, `carriers/carriers.css`), and the ticket has two tighter forms, below 760 px and below 640 px of window height. The border shows its flags only in a window at least 1280 px wide and 600 px tall. In any other it is the compact form, with the flags folded into the map.

Everything on the painting is placed in scene units, read through the CSS variable `--u`. One scene is 1000 units tall on a wide screen and 1000 units across on a phone. A scene's stylesheet holds every placement for both layouts, so changing a composition means changing one file.

## The sign-up ticket

The site is static, so the ticket posts to an address outside it. Set that address when building:

```
NEXT_PUBLIC_SIGNUP_URL=https://... npm run build
```

It is sent `form`, `name`, `mobile` (ten digits), `pin`, `page` and `from` (the `?from=` tag on the link the visitor arrived by), and should answer with JSON such as `{ "number": "0417" }`.

Until an address is set, the built site's ticket offers no fields and says "The cans are not out yet. Sign-ups open soon." The development server and a review build pretend to send, and print "Test only. Nothing was sent." on the receipt, so the ticket can be tried.

## Looking at it before launch

`npm run review` makes a review build in `review/`: a copy of the site for showing to people before the real one is public. Put the folder anywhere that serves files, at any address and in any folder, and open it.

A review build differs from the real one (`npm run build`, in `out/`) in five ways:

- It reaches its own files by paths that start at the page. The real build starts them at the root of the site's address.
- Its ticket pretends to send, as above.
- It carries the WebP pictures only, not the AVIF ones.
- Its scripts and stylesheets are in `next/`, not `_next/`. Some places that serve files leave out or refuse names that start with an underscore.
- Its tab title ends in "(review build)".

Never put a review build where the real site goes.

The review build is kept in two places:

- At https://kpareek927.github.io/chakh-naa_site/, served by GitHub Pages from the `gh-pages` branch. Anyone who has the address can open it. The page asks search engines not to list it.
- As a private page on Claude: https://claude.ai/artifact/G9CSLH3NRbNdAP6gyGFzib. Only the people it has been shared with can open it.

The `gh-pages` branch holds only the built files and an empty `.nojekyll`, which tells GitHub Pages to serve them as they are. To renew the public copy after a change:

```
npm run review
git worktree add ../chakh-naa-pages gh-pages     # the first time only
git -C ../chakh-naa-pages rm -rq .
cp -r review/. ../chakh-naa-pages/ && touch ../chakh-naa-pages/.nojekyll
git -C ../chakh-naa-pages add -A
git -C ../chakh-naa-pages commit -m "Review build of <commit on homepage>"
git -C ../chakh-naa-pages push
```

On Windows, run these in Git Bash.

GitHub puts the new copy up within a minute or two. To take the public copy down, delete the `gh-pages` branch or switch Pages off under the repository's Settings.

While the site is one page, "paths that start at the page" is simply `./`. A second page in a folder of its own will need its paths counted from that folder: see `tools/review.mjs`.

## Before the site goes public

- `content/site.ts` has `url: ''`. While it is empty, every page asks search engines not to list it. Set it to the site's address on the day it has one.
- Every picture is still a stand-in. See below.
- The Hindi on the site still has to be read by Koustubh.

## Where things are

The folders are named after the design system's own words.

| Folder | What is in it |
| --- | --- |
| `app/` | The pages |
| `painting/` | The travel engine and the scenes. One folder to a scene |
| `carriers/` | The things words sit on: banner, slip, tag, stamp, ticket, button |
| `chrome/` | What frames every page: the border and the hem |
| `pictures/` | The picture component and the register of every picture |
| `content/` | Every word on the site, Hindi and English side by side |
| `forms/` | The form rules and sending |
| `art/` | Originals. `label-art/`, `cut-outs/` and `fonts/` are as delivered and never edited by hand. `drawings/` is written by `tools/standins/make_pieces.py` |
| `public/pictures/` | Sized pictures, written by `npm run pictures`. Not committed |
| `tools/` | The scripts that cut pictures and typefaces, draw the stand-ins, make the review build, and serve a built site |
| `tests/` | Unit tests, browser checks and the screenshot script |
| `docs/` | The design documents and the implementation plans |

## Stand-ins

Every picture on the site holds the place of art that does not exist yet: the artist's reworked drawings, and photographs of the real cans. Each one is flagged in `pictures/register.json` with a line saying what replaces it, and `npm run pictures -- --stand-ins` prints the list. Nothing on that list should go live without a decision.

To replace a drawing, put the new PNG, on a clear ground, in `art/drawings/` under the same name, set its size and origin in `art/drawings/pieces.json` in scene units, and run `npm run pictures`. To redraw the script-drawn stand-ins instead, run `python3 tools/standins/make_pieces.py` (needs Python with Pillow, numpy, opencv-python and playwright).

## Typefaces

Rozha One, Tiro Devanagari Hindi, Kalam and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`. `tools/subset-fonts.py` cuts them down to the scripts the site uses and writes them to `public/fonts/`.
