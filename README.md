# Chakh-Naa website

The website for Chakh-Naa, bhujia in a can that pours.

The site follows one design direction, called Sawari: a single painted scroll that travels sideways on wide screens and downward on phones. Two documents govern everything in this repository. Read them before changing anything.

- The Sawari design system: `docs/design/sawari-design-system.pdf` (live copy: https://claude.ai/artifact/TgtdfDMZ44pHeWh6vtiNye)
- The build proposal: `docs/design/build-proposal.pdf` (live copy: https://claude.ai/artifact/TtbBCZsBFjt4ehgCAFzGVj)

The live copies are the source of truth. The PDFs are snapshots taken on 25 December 2026.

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
| `node tools/serve-out.mjs` | Serve the built site in `out/` on http://localhost:4173 |
| `npm run pictures` | Cut pictures only. Add `-- --stand-ins` to list every stand-in |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Unit tests for the scroll arithmetic and the form rules |
| `npm run test:browser` | Build, then run the browser checks in Chrome, including an accessibility scan |
| `node tests/browser/shoot.mjs` | Screenshot the homepage at every size into `tests/browser/shots/`. Add `--states` for the map, a tapped can and the ticket |

The browser checks and the screenshots need Google Chrome on the machine.

## What is built

The homepage, on the `homepage` branch: five scenes, the founders, the hem and the border. No other page exists yet, so the border's second button, Stock it, is drawn disabled. It becomes a link when `site.built.stockIt` in `content/site.ts` is turned on.

## Two layouts

A window at least 900 px wide and 640 px tall, landscape, with motion allowed, gets the wide layout: the page still scrolls down, and the painting travels sideways. Every other window gets the downward layout, where the five scenes are stacked. The class `wide` on `<html>` says which one is in use. It is set by a short script in `app/layout.tsx` before the first paint.

Everything on the painting is placed in scene units, read through the CSS variable `--u`. One scene is 1000 units tall on a wide screen and 1000 units across on a phone. A scene's stylesheet holds every placement for both layouts, so changing a composition means changing one file.

## The sign-up ticket

The site is static, so the ticket posts to an address outside it. Set that address when building:

```
NEXT_PUBLIC_SIGNUP_URL=https://... npm run build
```

It is sent `form`, `name`, `mobile` (ten digits), `pin`, `page` and `from` (the `?from=` tag on the link the visitor arrived by), and should answer with JSON such as `{ "number": "0417" }`.

Until an address is set, the built site says "Sign-ups open soon." and its button is switched off. The development server pretends to send, and prints "Test only. Nothing was sent." on the receipt, so the ticket can be tried.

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
| `tools/` | The scripts that cut pictures and typefaces, draw the stand-ins, and serve the built site |
| `tests/` | Unit tests, browser checks and the screenshot script |
| `docs/` | The design documents and the implementation plans |

## Stand-ins

Every picture on the site holds the place of art that does not exist yet: the artist's reworked drawings, and photographs of the real cans. Each one is flagged in `pictures/register.json` with a line saying what replaces it, and `npm run pictures -- --stand-ins` prints the list. Nothing on that list should go live without a decision.

To replace a drawing, put the new PNG, on a clear ground, in `art/drawings/` under the same name, set its size and origin in `art/drawings/pieces.json` in scene units, and run `npm run pictures`. To redraw the script-drawn stand-ins instead, run `python3 tools/standins/make_pieces.py` (needs Python with Pillow, numpy, opencv-python and playwright).

## Typefaces

Rozha One, Tiro Devanagari Hindi, Kalam and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`. `tools/subset-fonts.py` cuts them down to the scripts the site uses and writes them to `public/fonts/`.
