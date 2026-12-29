# Chakh-Naa website

The website for Chakh-Naa, bhujia in a can that pours. Two pages: the homepage, and Founders.

The site follows one design direction, called Sawari: the world is drawn, in the hand of the labels, and the product is real and stands in front of it. Three documents govern everything in this repository. Read them before changing anything.

- The Sawari design system: `docs/design/sawari-design-system.pdf` (live copy: https://claude.ai/artifact/TgtdfDMZ44pHeWh6vtiNye)
- The world of Chakh-Naa, which every line of copy is written from: https://claude.ai/artifact/BHF5rCiJTSHmvi334vz55x. It is kept on Claude only and has no snapshot here. What the site needs of it is in "The story" below, and in the notes at the head of `content/home.ts` and `content/cast.ts`.
- The build proposal: `docs/design/build-proposal.pdf` (live copy: https://claude.ai/artifact/TtbBCZsBFjt4ehgCAFzGVj)

The live copies are the source of truth. The PDFs are snapshots: the design system's was taken on 29 December 2026, the build proposal's on 26 December 2026.

The site has been through three versions, and the two earlier ones are kept as they were.

- The first homepage was one painting that travelled sideways. The build proposal describes it. It was reviewed on 26 December 2026 and replaced: it read like a document and not like a site. It is on the `homepage-v1` branch.
- The second was the site rebuilt as pages you scroll, with Founders on a page of its own. It was reviewed on 29 December 2026: its copy explained too much, one member of the procession had a band to himself, it kept saying that the cans were not on sale, and its story did not hold together. It is on the `homepage-v2` branch.
- The third is this one, on the `homepage` branch. Its layout is the second's. What changed is the story, the words and how the cast is shown.

What changed each time, and why, is at the head of the design system.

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
| `npm test` | Unit tests for the slip's rules |
| `npm run test:browser` | Build the site and the review copy, then run the browser checks in Chrome, including an accessibility scan of both pages. Takes about four minutes |
| `node tests/browser/shoot.mjs` | Screenshot both pages at every size into `tests/browser/shots/`. Add `--states` for the phone's menu, the other flavours, the procession and the slip |

The browser checks and the screenshots need Google Chrome on the machine.

## What is built

Two pages, on the `homepage` branch.

**The homepage** runs downward in seven sections, each in its own file under `home/`:

| Section | What it is for | What a visitor can do |
| --- | --- | --- |
| The first screen (`Hero`, `NowOn`) | Says what the thing is, and prints the word सवारी with its four meanings | Two buttons: the slip, and the cans |
| The can (`TheCan`) | What the bhujia rides in: one sentence, the two orders printed on every label, and a notice | Read |
| The cans (`Flavours`) | The three who ride | Choose a flavour: the cans, the sheet and the whole section's colour change |
| Bikaner (`Bikaner`) | Where it sets out | Read |
| The sawari (`Sawari`, `CastRail`) | Everyone who comes along: the six members of a procession, on one strip | Travel the procession sideways, from its tail to its head |
| For shops (`Shops`) | A word to shopkeepers and distributors | Stock it: opens the slip for a shop |
| The last stop (`LastStop`) | The arrival: the slip, and three enquiries | Fill in the slip; open an enquiry |

**Founders** (`app/founders/`) is the only place the founders are named. A browser check fails if any of their names appears on the homepage.

Every page has the menu across the top (`chrome/Header.tsx`) and the hem at the foot (`chrome/Footer.tsx`), which writes the whole menu out again. An address that leads nowhere gets a page of its own (`app/not-found.tsx`) with the same menu and hem, and a way home.

## The story

The homepage is one dictionary entry. सवारी means four things: what is ridden, the one who rides, a procession, and an arrival. The first screen prints the entry on a slip, and the sections under it take the four meanings in a dictionary's order: the can; the three flavours; Bikaner, where it sets out, and the procession that comes with it; the shelf and the table, where it arrives. Nothing on the page says so. A section says one thing and leaves the rest to its picture.

Three rules follow, and the browser checks under "what was asked for on 29 December" hold each of them.

- The site never says that the cans cannot be bought yet. The fourth meaning is the news: सवारी आ रही है, the sawari is on its way. It is the last line of every page and the lead of the last section. The one exception is the receipt of a slip that only pretended to send, which says so.
- Every member of the procession is entered the same way: a name, a post, the flavour it travels with where it has one, and one line of two sentences. All six stand on one strip, and the three who are on the labels are drawn to one height. Nobody has a section, a band or a size to himself. On the Founders page the three portraits take up the same area, in three shapes.
- The pages say it in few words. The homepage's reading, the slip aside, is held under 470 words, and the Founders page under 140. On 26 December the homepage ran to 786.

The world behind this, its five laws and its six posts, is written down in The world of Chakh-Naa. Read it before writing a line. It also keeps apart what is true and has a source from what is made up: the notes at the head of `content/cast.ts` give the sources for the fish, the tiger and the man with the umbrella.

## How a page is put together

A page is a stack of full-width sections. A section has the class `band`; what is written in it sits in an `inner`, which keeps the page's margins and never grows past 1440 px. The window sizes that matter:

- From 900 px a section sets its reading and its picture side by side. Below that everything is one column. Under 360 px the first screen puts its two buttons before the slip, so the main button is on the first screen of the smallest phone.
- From 1180 px the menu is written out in the header. Below that it folds into a sheet. Under 560 px the bar's main button keeps its Hindi and drops its English, and under 360 px the bar holds the wordmark and the menu only. Nothing in the bar is ever squeezed: a browser check walks every width from 320 to 1920 px, one pixel at a time, and fails if anything in the bar is cut, overlaps its neighbour or leaves the bar.
- From 1200 px the can's notes are tied to the can, and the shops' sheet is pinned to the sky.

Every picture is placed in units, read through the CSS variable `--u`. Whatever holds a picture says how long a unit is: the first screen's tiger is 1360 units long and as wide as the window, so there one unit is a 1360th of the window's width. A section's stylesheet holds every placement for a phone and for a wide window, so changing a composition means changing one file.

Things in a picture move like puppets: two poses, in steps (`pictures/pictures.css`). A picture marked `data-arrive` plays its puppets three times when it comes onto the screen. Nothing moves for a visitor who has asked for less motion, and nothing that matters needs script: with script off the menu's sheet, the flavour tabs and the procession's two buttons are hidden, all three flavours' sheets show, and the hem's menu still goes everywhere.

Two rules about pictures and words.

Nothing loose in a picture may lie over a line of reading: not a cloud, not a kite's tail, not a star. Pieces are placed in units of the window's width and words are set in ems, so two things that are apart at one width can meet at another, and did, in three sections, before this was checked. So each section keeps its loose pieces where words cannot come. The flavours' kite, crane and clouds hang from the banner's own row, above the title. Bikaner's reading stops short of the camel's note. The last stop's stars keep to a strip above the title and a strip beside the plate. A browser check ("no loose piece of a picture shares a pixel with a line of reading") holds all of it: at seventeen widths it photographs each page twice, the second time with every loose piece hidden, and fails if the two differ anywhere inside a line of words. It does this for all three flavours. If you move a piece, run it.

A picture takes its shape from the register (`pictures/register.json`), not from its file. The files of one picture are cut to whole pixels, so no two have quite the same shape, and a browser may swap one for another whenever it likes.

One rule about the stylesheets. The rules that place a piece (`pictures/pictures.css`) are not in a cascade layer, and Tailwind's own rules are. A rule in a layer always loses to one that is not, whatever its selector, so anything that has to move or resize a piece must be written outside a layer too. Section stylesheets are.

## The sign-up slip

The slip is for a table or for a shop. A shop is asked one more thing, what it is called, and is told it will get the price list. Anything on a page marked `data-ticket-kind="shop"` turns the slip to a shop when it is pressed, and a link from another page does the same with `?for=shop` in its address.

The site is static, so the slip posts to an address outside it. Set that address when building:

```
NEXT_PUBLIC_SIGNUP_URL=https://... npm run build
```

It is sent `form`, `kind` (`home` or `shop`), `name`, `shop` (empty for a home), `mobile` (ten digits), `pin`, `page` and `from` (the `?from=` tag on the link the visitor arrived by), and should answer with JSON such as `{ "number": "0417" }`.

Until an address is set, the built site's slip offers no fields and says "The list opens soon." The development server and a review build pretend to send, and print "Test only. Nothing was sent." on the receipt, so the slip can be tried. That line is kept on purpose: a receipt that looked real would have people believe a number had been taken.

## Looking at it before launch

`npm run review` makes a review build in `review/`: a copy of the site for showing to people before the real one is public. Put the folder anywhere that serves files, at any address and in any folder, and open it.

A review build differs from the real one (`npm run build`, in `out/`) in six ways:

- It reaches its own files by paths that start at the page. The real build starts them at the root of the site's address.
- Its pages are files side by side at the top of the folder, `index.html` and `founders.html`, and they name each other that way. The real build keeps each page in a folder of its own, at `/` and `/founders/`.
- Its slip pretends to send, as above.
- It carries the WebP pictures only, not the AVIF ones.
- Its scripts and stylesheets are in `next/`, not `_next/`. Some places that serve files leave out or refuse names that start with an underscore.
- Its tab titles end in "(review build)". Nothing on the page itself says so.

Never put a review build where the real site goes.

The review build is kept in two places:

- At https://kpareek927.github.io/chakh-naa_site/, served by GitHub Pages from the `gh-pages` branch. Anyone who has the address can open it. The pages ask search engines not to list them.
- As a private page on Claude (https://claude.ai/artifact/EpBqCtHYr4hprwe49gSTkt). Only the people it has been shared with can open it.

The two earlier versions are kept beside it, so the three can be compared:

| Version | Public address | Page on Claude | Branch |
| --- | --- | --- | --- |
| The site as it stood on 26 December 2026 | https://kpareek927.github.io/chakh-naa_site/v2/ | https://claude.ai/artifact/EyHav8t3ZSp28d7oBmfTum | `homepage-v2` |
| The first homepage | https://kpareek927.github.io/chakh-naa_site/v1/ | https://claude.ai/artifact/G9CSLH3NRbNdAP6gyGFzib | `homepage-v1` |

The `gh-pages` branch holds only built files and an empty `.nojekyll`, which tells GitHub Pages to serve them as they are. To renew the public copy after a change, leaving the earlier versions in `v1/` and `v2/` where they are:

```
npm run review
git worktree add ../chakh-naa-pages gh-pages     # the first time only
git -C ../chakh-naa-pages rm -rq -- . ':(exclude)v1' ':(exclude)v2'
cp -r review/. ../chakh-naa-pages/ && touch ../chakh-naa-pages/.nojekyll
git -C ../chakh-naa-pages add -A
git -C ../chakh-naa-pages commit -m "Review build of <commit on homepage>"
git -C ../chakh-naa-pages push
```

On Windows, run these in Git Bash.

GitHub puts the new copy up within a minute or two. To take the public copy down, delete the `gh-pages` branch or switch Pages off under the repository's Settings.

## Before the site goes public

- `content/site.ts` has `url: ''`. While it is empty, every page asks search engines not to list it. Set it to the site's address on the day it has one.
- The slip has nowhere to send to until `NEXT_PUBLIC_SIGNUP_URL` is set.
- Every picture is still a stand-in. See below.
- The Hindi on the site still has to be read by Koustubh. The list is at the end of the design system. Ten lines are new on 29 December: सवारी आ रही है, the notice in the can's section, the six posts, अभी and कुछ नहीं.
- Each founder's own note is missing. `content/founders.ts` has `note: null` for all three, and nothing stands in its place on the page: no invented sentence, and no line saying that one is missing.
- The three flavour notes in `content/cans.ts` were written before there was a can to taste from. Rewrite them from the first batch.
- Five things on the site say something Diksha has not yet confirmed:
  - that Bikaner fried the first bhujia in 1877 (`content/home.ts`), told as the town's own claim. It is the popular account, as given in CNN Travel's piece on Bikaneri bhujia and in Wikipedia's article "Bikaneri bhujia";
  - the name read as an instruction, चख ना, "go on, taste" (`content/site.ts`), which is in the hem of every page;
  - the promise to shops that the price list will reach them (`content/home.ts`, `content/forms.ts`);
  - two of the notes tied to the can (`content/home.ts`), "opens to pour, shuts after" and "one hand is enough", written before a pouring can exists;
  - the fish's line (`content/cast.ts`), which says the fort at Bikaner still keeps a fish standard. The source is Live History India's piece on the Mahi Maratib, "The Rohu Fish & the Mughals", which says the original insignia is shown at Junagarh Fort. Nobody has been to check.
- There is no price, ingredient, shelf life, address or licence number anywhere on the site, because none has been given.

## Where things are

The folders are named after the design system's own words.

| Folder | What is in it |
| --- | --- |
| `app/` | The pages: the homepage, and `founders/` |
| `home/` | The homepage's seven sections. One component and one stylesheet to a section |
| `carriers/` | The things words sit on: banner, sheet, tag, stamp, slip (`Ticket`), button |
| `chrome/` | What frames every page: the menu and the hem, and the mark that plays a picture's puppets when it arrives |
| `pictures/` | The picture component, the puppets, and the register of every picture |
| `content/` | Every word on the site, Hindi and English side by side. `home.ts` runs in the order of the page |
| `forms/` | The slip's rules and its sending |
| `art/` | Originals. `label-art/`, `cut-outs/` and `fonts/` are as delivered and never edited by hand. `drawings/` is written by `tools/standins/make_pieces.py` |
| `public/pictures/` | Sized pictures, written by `npm run pictures`. Not committed |
| `tools/` | The scripts that cut pictures and typefaces, draw the stand-ins, make the review build, and serve a built site |
| `tests/` | Unit tests, browser checks and the screenshot script |
| `docs/` | The design documents and the implementation plans |

## Stand-ins

Every picture on the site holds the place of art that does not exist yet: the artist's reworked drawings, and photographs of the real cans. Each one is flagged in `pictures/register.json` with a line saying what replaces it, and `npm run pictures -- --stand-ins` prints the list. Nothing on that list should go live without a decision.

To replace a drawing, put the new PNG, on a clear ground, in `art/drawings/` under the same name, set its size and origin in `art/drawings/pieces.json` in units, and run `npm run pictures`. To redraw the script-drawn stand-ins instead, run `python3 tools/standins/make_pieces.py` (needs Python with Pillow, numpy, opencv-python and playwright).

## Typefaces

Rozha One, Tiro Devanagari Hindi, Kalam and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`. `tools/subset-fonts.py` cuts them down to the scripts the site uses and writes them to `public/fonts/`. Anton is cut to capitals and figures only: anything set in it with a small letter falls back to another face.
