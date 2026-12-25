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
| `npm run pictures` | Cut pictures only |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Unit tests for the scroll arithmetic and the form rules |
| `npm run test:browser` | Browser checks in Chrome, including accessibility |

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
| `art/` | Originals exactly as delivered. Never edited by hand |
| `public/pictures/` | Sized pictures, written by `npm run pictures`. Not committed |
| `tools/` | The scripts that cut pictures and typefaces, and that draw the stand-ins |
| `tests/` | Unit tests and browser checks |
| `docs/` | The design documents and the implementation plans |

## Stand-ins

Some pictures hold the place of art that does not exist yet. Each one is flagged in `pictures/register.ts`, and `npm run pictures` prints the list. Nothing on that list should go live without a decision.

## Typefaces

Rozha One, Tiro Devanagari Hindi, Kalam and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`.
