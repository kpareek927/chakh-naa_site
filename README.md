# Chakh-Naa website

The website for Chakh-Naa, bhujia in a can that pours. Two pages: the homepage, and Founders.

Three documents govern everything in this repository. Read them before changing anything.

- The design system: `docs/design/sawari-design-system.pdf` (live copy: https://claude.ai/artifact/TgtdfDMZ44pHeWh6vtiNye). It keeps the name of the direction it started from, Sawari. The procession that name came from is no longer on the site.
- The world of Chakh-Naa, which every line of copy is written from: https://claude.ai/artifact/BHF5rCiJTSHmvi334vz55x. It is kept on Claude only and has no snapshot here. What the site needs of it is in "The world and the voice" below, and in the notes at the head of `content/home.ts` and `content/cans.ts`.
- The build proposal: `docs/design/build-proposal.pdf` (live copy: https://claude.ai/artifact/TtbBCZsBFjt4ehgCAFzGVj). It describes the first homepage, and is kept for the stack and the folder structure, which have not changed.

The live copies are the source of truth. The PDFs are snapshots: the design system's was taken on 30 December 2026, the build proposal's on 26 December 2026.

The site has been through four versions, and the three earlier ones are kept as they were.

- The first homepage was one painting that travelled sideways. It was reviewed on 26 December 2026 and replaced: it read like a document and not like a site. It is on the `homepage-v1` branch.
- The second was the site rebuilt as pages you scroll, with Founders on a page of its own. It was reviewed on 29 December 2026: its copy explained too much, one member of the procession had a band to himself, it kept saying that the cans were not on sale, and its story did not hold together. It is on the `homepage-v2` branch.
- The third kept that layout and retold it around one word, sawari, and a procession of six characters. It was reviewed on 30 December 2026: customers do not care about a procession, the page was full of boxes, and the cans were small. It is on the `homepage-v3` branch.
- The fourth is this one, on the `homepage` branch. The story is out. The site is the three label paintings shown large, the cans shown larger than anything else, and the can's own orders. It has no form: its buttons open WhatsApp.

What changed each time, and why, is at the head of the design system.

## This branch: the pour (a working stretch, 30 December 2026)

This branch, `v5-pour`, is not the site. It is a first stretch of a fifth version, built for Diksha to scroll before the rest is rebuilt. The fourth version was reviewed on 30 December 2026: its flow was off (posters stacked like a slide deck, and Founders on a separate page while everything else scrolled), each picture carried a line saying what the picture already showed, and the three lines "The moustache is bhujia." and its two fellows were juvenile. Diksha then chose three things: a pour that reveals each world, every menu item as a page of its own, and one small incident for each character in place of a caption.

What is built here is the homepage as one take (`film/`). The rest of the tree is the fourth version, unchanged, and most of it is no longer used by the homepage. The header shows no menu on this branch, and the Founders page is still the fourth version's.

- Scrolling tips a can and pours it. The heap rises until the screen is all bhujia. Then the bhujia settles into the bhujia that is already painted in the next flavour's picture: it turns out to be the man's moustache, what the tiger is tipping into his mouth, and the rain over the pink city with the heap in the umbrella. No line on the page says so.
- Each world then rests: its name in Hindi with the English beside it, one line (`lore` in `content/cans.ts`), a Get it button, and its can standing on something in the painting (the curl of the moustache, the tiger's belly, the city wall).
- Everything that moves is a function of how far the page is scrolled (`film/timeline.ts`), so it runs backwards and stops when the finger stops. `film/Film.tsx` reads the resting layout from `film/film.module.css` and moves the camera and the cans. `film/pour.ts` draws the stream, the heap and the settling mass on one canvas.
- What is poured is drawn as bhujia is: thin, short, separate strands (`film/strands.ts`), in the colours of the heap painted in the umbrella on the Classic label, brightened. The stream is strands falling one by one; a heap is a tile of tangled strands with loose strands laid over its edge, and has no outline. A strand is about a seventieth of the can's width.
- The first take of the pour (commit `02d235a`) filled the heap with the woven texture of the painted moustache inside a maroon outline. Diksha rejected it on sight on 30 December: "the pour absolutely doesn't look like bhujia", "have you seen bhujiya in real life?", "it's much thinner like noodles". The strands were then checked against two photographs of the real thing on Wikimedia Commons before she was shown them: "Street vendor selling namkeen, bhujia and mixtures at Jaisalmer.jpg" (a mound of fine yellow strands) and "Bikaneri bhujia in West Bengal, India, photographed by Yogabrata Chakraborty, on March 11, 2023.jpg" (a bowl of shorter, thicker pieces). The two differ in thickness; the drawing follows the fine one, because that is the one she described. Check anything that stands for the product against the product before showing it.
- Where the pour settles is traced from the paintings: `tools/make-film-art.py` writes each painting's own bhujia to `film/shapes.generated.json`. Run it again if a painting changes.
- With script off, or for a visitor who has asked for less motion, the same scenes stand one under another at rest.
- A scene that is not up is unseen but is still read out and can be tabbed into. The film goes to a scene when something in it takes the focus.

The stretch can be scrolled on a private Claude page: https://claude.ai/artifact/M3yqD1A8BkvMmsXHDsEDz8. It is not on the public address. The first take, with the woven pour, is kept as its own private page so the two can be compared: https://claude.ai/artifact/U3mm12D66bEnhLxVbAyUzy.

Checked on this branch: types, lint, the unit tests (`tests/film.test.ts` covers the timeline, `tests/strands.test.ts` the strands), the build, and the film by screenshot at laptop and phone sizes. The browser checks in `tests/browser/` were written for the fourth version's sections and have not been rewritten: they will fail here. Not yet looked at on a real phone, in Safari or Firefox, or with a screen reader.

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
| `npm test` | Unit tests for the WhatsApp links |
| `npm run test:browser` | Build the site and the review copy, then run the browser checks in Chrome, including an accessibility scan of both pages. Takes about three minutes |
| `node tests/browser/shoot.mjs` | Screenshot both pages at every size into `tests/browser/shots/`. Add `--states` for the phone's menu and each section on its own |

The browser checks and the screenshots need Google Chrome on the machine.

## What is built

Two pages, on the `homepage` branch.

**The homepage** runs downward. Each part is one order from the can, or one scene from a label, and each is in its own file under `home/`:

| Section | The order, or the scene | What it is |
| --- | --- | --- |
| The first screen (`Hero`) | सीधा डालो, pour it straight | The colour of bhujia, "Bhujia that pours.", one sentence, the main button, and the three cans as tall as the window allows |
| The can (`TheCan`) | निकालो मत, do not take it out | The order set from margin to margin, with a can standing in the middle of the sentence. The page's one section of lettering |
| The three scenes (`Scenes`) | The moustache is bhujia. The tiger drinks bhujia. The rain is bhujia. | One scene to a flavour: the painting from its label as wide as the window, its two cans, its name, one line and its own button |
| On everything (`OnEverything`) | सब पर डालो, put it on everything | A wall of the names of what it goes on. The names fill with bhujia when they come onto the screen |
| Bikaner (`Bikaner`) | | Where it is fried. Mostly sky |
| For shops (`Shops`) | दुकान में रखो, stock it | A shelf of cans that runs past both edges of the page, and one button |
| Get it (`GetIt`) | मँगाओ, get it | The page's largest lettering, the button, and the WhatsApp number written out |

**Founders** (`app/founders/`) is the only place the founders are named. A browser check fails if any of their names appears on the homepage.

Every page has the menu across the top (`chrome/Header.tsx`) and the hem at the foot (`chrome/Footer.tsx`), which writes the whole menu out again. An address that leads nowhere gets a page of its own (`app/not-found.tsx`) with the same menu and hem, and a way home.

## The world and the voice

**The world.** On all three labels something ordinary has turned out to be bhujia: a moustache, the monsoon, a tiger's drink. So the site is a place with more bhujia than there should be, and each can is one scene from it. There is no plot and no cast. The page never says that this is the idea. It shows the three scenes one after another, and then turns the names of nine dishes into bhujia.

**The voice.** The can talks, and it only gives orders. Two of them are printed on every label: निकालो मत and सीधा डालो. The site carries on in the same voice: सब पर डालो, दुकान में रखो, मँगाओ. The brand's own name is one of them: चख ना, go on, taste. The Hindi is the order. The English beside it is plain and says what the thing is.

Seven rules follow from Diksha's reviews, and the browser checks hold each of them.

- The sawari story is gone. Nothing seen, read out or written into a page mentions a procession, a ride, a stop or the word itself.
- The only outlined shapes are buttons. A card, a tag, a ribbon, a panel, a boxed tab and a slip are all gone: the homepage had 41 of them on 29 December and has none. Everything that is read is set straight on the page's colour.
- The cans are the largest thing on the first screen: at least half the height of a wide window, and whole on it.
- Each of the three cans has a scene of its own, set with the same words in the same sizes, its painting from edge to edge, and its cans drawn at one size. No flavour has more than another. On the Founders page the three portraits take up the same area, in three shapes.
- No flavour says what it goes on. That is a section of its own.
- The main button reads मँगाओ, Get it. There is no form anywhere.
- The site never says that the cans cannot be bought yet, and the pages say it in few words: the homepage is held under 300 words and stood at 278 on 30 December. On 26 December it ran to 786.

Two older rules still stand: nothing is set in italics or in a face that leans, and the founders are named on their own page only.

The world, its rules and where the idea was taken from are written down in The world of Chakh-Naa. Read it before writing a line.

## Get it and Stock it

There is no form and nothing is stored. Every Get it and Stock it is a plain link that opens WhatsApp on one number, with a message already written:

| Button | The message |
| --- | --- |
| Get it, in the menu, on the first screen, in the last section and in the hem | Hi Chakh-Naa! I want the bhujia that pours. My PIN code is |
| Get it, in a flavour's scene | Hi Chakh-Naa! I'd like the Peri Peri can. My PIN code is (and so for Pudina and Classic) |
| Stock it | Hi Chakh-Naa! I'd like to stock your cans. My shop is in |

The number is in `content/site.ts` and the messages are in `content/whatsapp.ts`. The visitor can change the message, and nothing is sent until they press send in WhatsApp. A link opens beside the site, so the page is still there afterwards, and it works with script switched off.

The number is public. It is written out in the last section of the homepage, it is in the address of every button, and it is in this repository, which anyone can read. Someone has to be answering it.

## How a page is put together

A page is a stack of full-width sections. A section has the class `band`; what is written in it sits in an `inner`, which keeps the page's margins and never grows past 1440 px. The window sizes that matter:

- Below 900 px everything is one column: words, then cans, then the painting.
- From 900 px a section sets its words and its cans side by side, and a scene's painting comes up under them.
- From 1180 px the menu is written out in the header, and the words of the first two scenes stand inside the painting's own empty corner, so a scene is its painting and nothing above it. Below 1180 px the menu folds into a sheet. Under 560 px the bar's main button keeps its Hindi and drops its English, and under 360 px the bar holds the wordmark and the menu only. Nothing in the bar is ever squeezed: a browser check walks every width from 320 to 1920 px, one pixel at a time, and fails if anything in the bar is cut, overlaps its neighbour or leaves the bar.

Every piece of a picture is placed in units, read through the CSS variable `--u`. Whatever holds a picture says how long a unit is: the tiger is 1360 units long and as wide as the window, so in its scene one unit is a 1360th of the window's width. A can placed in a scene is in the same units, so it stays where it was put at every width: the tall Peri Peri can stands on top of the moustache's right curl whatever the window. A section's stylesheet holds every placement for a phone and for a wide window, so changing a composition means changing one file.

Three things move by themselves, and only when they come onto the screen (`chrome/Arrivals.tsx` sets the marks, the stylesheets do the rest). A picture's puppets do their trick three times: the rain falls, the camel bobs, the cranes and flowers sway (`pictures/pictures.css`). And the names on the wall fill with bhujia, one after another, from the top down, and stay so. Everything moves in steps, never in a glide. Nothing moves for a visitor who has asked for less motion, and nothing that matters needs script: with script off the names are already made of bhujia, every button still opens WhatsApp, and the hem's menu goes everywhere.

The letters made of bhujia are cut from the label. `tools/make-texture.py` takes a patch from the thick of the painted moustache, makes it repeat without a seam, and writes `public/textures/bhujia.webp`. The stylesheet cuts that texture to the shape of each name. Nothing in it is drawn by the script.

Two rules about pictures and words.

No piece of a picture, and no can, may lie over a line of reading. Pieces are placed in units of the window's width and words are set in ems, so two things that are apart at one width can meet at another. A browser check holds it: at seventeen widths it photographs each page twice, the second time with every piece and every can hidden, and fails if the two differ anywhere inside a line of words. Words may stand in the corner of a painting where nothing is painted, and the check allows that because it looks at pixels, not at the painting's box. If you move a piece, run it.

A picture takes its shape from the register (`pictures/register.json`), not from its file. The files of one picture are cut to whole pixels, so no two have quite the same shape, and a browser may swap one for another whenever it likes.

One rule about the stylesheets. The rules that place a piece (`pictures/pictures.css`) are not in a cascade layer, and Tailwind's own rules are. A rule in a layer always loses to one that is not, whatever its selector, so anything that has to move or resize a piece must be written outside a layer too. Section stylesheets are.

## Looking at it before launch

`npm run review` makes a review build in `review/`: a copy of the site for showing to people before the real one is public. Put the folder anywhere that serves files, at any address and in any folder, and open it.

A review build differs from the real one (`npm run build`, in `out/`) in five ways:

- It reaches its own files by paths that start at the page. The real build starts them at the root of the site's address.
- Its pages are files side by side at the top of the folder, `index.html` and `founders.html`, and they name each other that way. The real build keeps each page in a folder of its own, at `/` and `/founders/`.
- It carries the WebP pictures only, not the AVIF ones.
- Its scripts and stylesheets are in `next/`, not `_next/`. Some places that serve files leave out or refuse names that start with an underscore.
- Its tab titles end in "(review build)". Nothing on the page itself says so.

Its buttons are the real ones: they open WhatsApp on the real number.

Never put a review build where the real site goes.

The review build is kept in two places:

- At https://kpareek927.github.io/chakh-naa_site/, served by GitHub Pages from the `gh-pages` branch. Anyone who has the address can open it. The pages ask search engines not to list them.
- As a private page on Claude (https://claude.ai/artifact/4xmX3puBTX1URtVyazeH6S). Only the people it has been shared with can open it.

The three earlier versions are kept beside it, so the four can be compared:

| Version | Public address | Page on Claude | Branch |
| --- | --- | --- | --- |
| The site as it stood on 29 December 2026 | https://kpareek927.github.io/chakh-naa_site/v3/ | https://claude.ai/artifact/EpBqCtHYr4hprwe49gSTkt | `homepage-v3` |
| The site as it stood on 26 December 2026 | https://kpareek927.github.io/chakh-naa_site/v2/ | https://claude.ai/artifact/EyHav8t3ZSp28d7oBmfTum | `homepage-v2` |
| The first homepage | https://kpareek927.github.io/chakh-naa_site/v1/ | https://claude.ai/artifact/G9CSLH3NRbNdAP6gyGFzib | `homepage-v1` |

The `gh-pages` branch holds only built files and an empty `.nojekyll`, which tells GitHub Pages to serve them as they are. To renew the public copy after a change, leaving the earlier versions in `v1/`, `v2/` and `v3/` where they are:

```
npm run review
git worktree add ../chakh-naa-pages gh-pages     # the first time only
git -C ../chakh-naa-pages rm -rq -- . ':(exclude)v1' ':(exclude)v2' ':(exclude)v3'
cp -r review/. ../chakh-naa-pages/ && touch ../chakh-naa-pages/.nojekyll
git -C ../chakh-naa-pages add -A
git -C ../chakh-naa-pages commit -m "Review build of <commit on homepage>"
git -C ../chakh-naa-pages push
```

On Windows, run these in Git Bash.

GitHub puts the new copy up within a minute or two. To take the public copy down, delete the `gh-pages` branch or switch Pages off under the repository's Settings.

## Before the site goes public

- `content/site.ts` has `url: ''`. While it is empty, every page asks search engines not to list it. Set it to the site's address on the day it has one.
- The WhatsApp number is live in every copy of the site, the public review copy included. Someone has to be answering it from the day the address is passed round.
- Every picture is still a stand-in. See below.
- The Hindi on the site still has to be read by Koustubh. The list is at the end of the design system. New on 30 December: सब पर डालो, the names on the wall (पोहा, चाट, भेल, खिचड़ी, दही-चावल, उपमा, दाल-चावल, सैंडविच, सीधा मुँह में), सब पर in the menu, and गलत पता on the page for a wrong address.
- Diksha has not yet gone through the list of what it goes on (`content/home.ts`), or the wording of the three WhatsApp messages (`content/whatsapp.ts`).
- Each founder's own note is missing. `content/founders.ts` has `note: null` for all three, and nothing stands in its place on the page: no invented sentence, and no line saying that one is missing.
- The three flavour notes in `content/cans.ts` say what the flavour's name promises and nothing more exact. Rewrite them from the first batch.
- Three things on the site say something Diksha has not yet confirmed:
  - that Bikaner fried the first bhujia in 1877 (`content/home.ts`), told as the town's own claim. It is the popular account, as given in CNN Travel's piece on Bikaneri bhujia and in Wikipedia's article "Bikaneri bhujia";
  - the name read as an order, चख ना, "go on, taste" (`content/site.ts`), which is in the hem of every page;
  - how the can works (`content/home.ts`): "The lid opens to pour and shuts after." It was written before a pouring can exists.
- There is no price, ingredient, shelf life, address or licence number anywhere on the site, because none has been given.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/` | The pages: the homepage, `founders/`, and the page for a wrong address |
| `home/` | The homepage's sections. One component and one stylesheet to a section. The three scenes share one of each |
| `carriers/` | The few things words sit on: the button, which is the site's only outlined shape, the stamp, and Hindi with its English beside it |
| `chrome/` | What frames every page: the menu and the hem, and the marks set when something comes onto the screen |
| `pictures/` | The picture component, the puppets, and the register of every picture |
| `content/` | Every word on the site, Hindi and English side by side. `home.ts` runs in the order of the page. `whatsapp.ts` has the messages |
| `art/` | Originals. `label-art/`, `cut-outs/` and `fonts/` are as delivered and never edited by hand. `drawings/` is written by `tools/standins/make_pieces.py` |
| `public/pictures/` | Sized pictures, written by `npm run pictures`. Not committed |
| `tools/` | The scripts that cut pictures and typefaces, cut the bhujia texture from the label, draw the stand-ins, make the review build, and serve a built site |
| `tests/` | Unit tests, browser checks and the screenshot script |
| `docs/` | The design documents and the implementation plans |

## Stand-ins

Every picture on the site holds the place of art that does not exist yet: the artist's reworked drawings, and photographs of the real cans. Each one is flagged in `pictures/register.json` with a line saying what replaces it, and `npm run pictures -- --stand-ins` prints the list. Nothing on that list should go live without a decision.

Twenty-five pictures are on the site. Four are cut from the label art: the moustache man, the tiger, the rain over the city, and the man with the umbrella on the Founders page. Six are renders of the cans. The other fifteen are small drawings made by script in the hand of the labels, kept until the artist's pieces arrive: the sun, the camel, the kadhai, the two dunes, the small cloud, the cloud band, the bolt, the rain, the falling bhujia, the steel plate, the crane, a spray of flowers, a single flower and the fish. Ten that were on earlier versions are not on this one and were taken out of the register: the four ribbons, the drawn shelf, the arrow, the two kites, the large cloud and the second spray of flowers. They are on the `homepage-v3` branch.

To replace a drawing, put the new PNG, on a clear ground, in `art/drawings/` under the same name, set its size and origin in `art/drawings/pieces.json` in units, and run `npm run pictures`. To redraw the script-drawn stand-ins instead, run `python3 tools/standins/make_pieces.py` (needs Python with Pillow, numpy, opencv-python and playwright). To cut the bhujia texture again after the moustache is repainted, run `python3 tools/make-texture.py` (needs Pillow and numpy) and check the box it cuts from still lies inside the moustache.

## Typefaces

Rozha One, Tiro Devanagari Hindi and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`. `tools/subset-fonts.py` cuts them down to the scripts the site uses and writes them to `public/fonts/`.

Rozha One is the display face in both scripts. Tiro Devanagari Hindi is for sentences. Anton is the can's own face: the wordmark, the stamp, the WhatsApp number, and the English half of a button or a row of the menu. It is cut to capitals and figures only, so anything set in it is set in capitals. There is no handwriting face: the one the site used until 30 December leaned like an italic, and the site has no italics.
