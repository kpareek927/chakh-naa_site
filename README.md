# Chakh-Naa website

The website for Chakh-Naa, bhujia in a can that pours. Six pages: the homepage, The cans, On everything, Bikaner, Founders and For shops. Every page opens with a can that scrolling tips and pours, and what the bhujia settles into is the page.

This is the fifth version of the site, on the `v5-pour` branch. It was built on 30 December 2026.

Three documents sit behind the site. Two of them have not caught up with this version: where they and this file disagree, this file and the code are right.

- The design system: `docs/design/sawari-design-system.pdf` (live copy: https://claude.ai/artifact/TgtdfDMZ44pHeWh6vtiNye). Its colours, typefaces, buttons and rules about words still hold. Its page layouts describe the fourth version.
- The world of Chakh-Naa, which the copy is written from: https://claude.ai/artifact/BHF5rCiJTSHmvi334vz55x. It is kept on Claude only. Its table of what each label shows still carries the three lines that were taken off the site on 30 December.
- The build proposal: `docs/design/build-proposal.pdf` (live copy: https://claude.ai/artifact/TtbBCZsBFjt4ehgCAFzGVj). It describes the first homepage, and is kept for the stack, which has not changed.

## The five versions

Each was reviewed by Diksha and replaced. The four earlier ones are kept as they were.

| Version | What it was | Why it was replaced | Branch |
| --- | --- | --- | --- |
| First, 26 December | One painting that travelled sideways | It read like a document and not like a site | `homepage-v1` |
| Second, 29 December | Pages you scroll, with Founders on a page of its own | The copy explained too much, one character had a band to himself, it kept saying the cans were not on sale, and the story did not hold together | `homepage-v2` |
| Third, 30 December | The same layout retold as a procession of six characters | Customers do not care about a procession, the page was full of boxes, and the cans were small | `homepage-v3` |
| Fourth, 30 December | Ten poster sections under the idea "everything is bhujia" | The flow was off: posters stacked like a slide deck, and Founders on a page of its own while everything else scrolled. Each picture carried a line saying what the picture already showed. "The moustache is bhujia." and its two fellows were juvenile | `homepage` |
| Fifth, 30 December | This one | | `v5-pour` |

Before the fifth was built Diksha chose three things: a pour that reveals each picture, every menu item as a page of its own, and one small incident for each character in place of a caption. She then saw one working stretch of the homepage and asked for three changes, all made: the pour drawn as bhujia is (thin, short strands), the painted moustache in the same fine strands, and the cans taken off the paintings.

## What is built

Every page has the menu across the top (`chrome/Header.tsx`), a film that fills the window under it, the last order (`home/GetIt.tsx`: मँगाओ, Get it, with the WhatsApp number written out) and the hem (`chrome/Footer.tsx`), which writes the whole menu out again.

| Page | The order | What the pour turns into |
| --- | --- | --- |
| Homepage (`app/page.tsx`, `film/Film.tsx`) | सीधा डालो, pour it straight | Three pours, one for each flavour. The bhujia settles into the bhujia already painted on that flavour's label, and the camera draws back to the whole painting. The flavour then rests with its name, one line about its character, its can and its own button |
| The cans (`cans/`) | निकालो मत, do not take it out | One pour settles into the six cans standing in a row. Then each flavour is brought forward alone on its own colour, with its name, a note, both sizes and its button |
| On everything (`everything/`) | सब पर डालो, put it on everything | No heap. A can stands beside a list of eight dishes. Scrolling picks it up and walks it down the list, and it shakes a little bhujia onto each name. Then it is put back, and the last line is shown: सीधा मुँह में, or straight into the mouth |
| Bikaner (`bikaner/`) | बीकानेर में बनी, made in Bikaner | The year 1877, made of strands, with two sentences and the MADE IN BIKANER stamp |
| Founders (`founders/`) | हम तीन, the three of us | Three portraits at one size, each a cut of a label, each with a name and one line. This is the only page that names the founders |
| For shops (`shops/`) | दुकान में रखो, stock it | A stack of ten cans, with the page's words and a Stock it button |

An address that leads nowhere gets a page of its own (`app/not-found.tsx`) with the same menu and hem, and a way home.

## How a film works

A film is a tall strip of page with a stage that stays on the screen while the strip goes by. Everything on the stage is a function of how far the page is scrolled, counted in screens (`film/timeline.ts`). Nothing runs on a clock, so a film runs backwards and stops when the finger stops.

- `film/take.ts` is the engine five pages share. A page lays its scenes out at rest in its stylesheet, for a phone and for a wide window, and marks them: `data-act` on a scene that a pour reveals, `data-shot` on each picture the bhujia settles into, `data-words` on what is written, `data-own` on a can. The engine reads where everything stands and does the moving. Its contract is in the comment at its head.
- One pour runs like this. The can standing on the first screen is picked up and tipped. Strands fall, and a heap rises until the stage is all bhujia. Under that cover the scene changes. The mass then draws in to the outlines of the pictures, the canvas clears, and the words are there.
- `film/pour.ts` draws the stream, the heap and the settling mass on one canvas. `film/strands.ts` draws one strand. What is poured is drawn as bhujia is: thin, short, separate strands in a loose tangle, in the colours of the heap painted in the umbrella on the Classic label. A heap has no outline: loose strands are laid over its edge.
- Where the pour settles is traced from the pictures. `tools/make-film-art.py` writes each picture's own bhujia to `film/shapes.generated.json`. `tools/make-bhujia-art.py` makes the two pictures that are themselves drawn in strands, the moustache and the year, and writes `film/baked.generated.json`. Run them again if a picture changes, and `node tools/mend-earring.mjs` after them. Both need Python with Pillow, numpy and opencv-python.
- `film/sprinkle.ts` is the On everything page, which works another way. The can is held nearly level, to the left of the list, and what it shakes out comes down in an arc (`tossAt` in `film/sprinkle-time.ts`). It stands far enough off that no part of it lies over a word. What lands is drawn on a canvas under the letters, so a vowel sign above a word's top line is never hidden: the letters are edged in the ground's colour and stand in front of the bhujia.
- A scene that is not up is unseen and untouchable, but it is still in the page: it is read out, and it can be tabbed into. The film goes to a scene when something in it takes the focus.
- With script off, or for a visitor who has asked for less motion, there is no film. The same scenes stand one under another at rest, and every page can be read from top to bottom.

The pour was checked against the real thing before Diksha saw it. The first take filled the heap with the woven texture of the painted moustache, and she rejected it on sight: "the pour absolutely doesn't look like bhujia", "it's much thinner like noodles". The strands were then drawn from two photographs on Wikimedia Commons: "Street vendor selling namkeen, bhujia and mixtures at Jaisalmer.jpg" (a mound of fine yellow strands) and "Bikaneri bhujia in West Bengal, India, photographed by Yogabrata Chakraborty, on March 11, 2023.jpg" (shorter, thicker pieces). The drawing follows the fine one. Check anything that stands for the product against the product before showing it.

## The world and the voice

**The world.** On all three labels something ordinary has turned out to be bhujia: a moustache, the monsoon, a tiger's drink. The site never says so. A pour turns into the picture, and the visitor finds it.

**The voice.** The can talks, and it only gives orders. Two are printed on every label: निकालो मत and सीधा डालो. The site carries on in the same voice, one order to a page, in Hindi, with plain English beside it. The brand's own name is one of them: चख ना, go on, taste.

**The characters.** Each figure on a label has one line: something that happened to him, which the picture does not show. "He was asked to trim it once." "He was offered a spoon once." "He was told it never rains in Bikaner." The founders, who are pictured by the same three figures, have one each as well.

These rules come from Diksha's reviews. The browser checks hold each of them.

- Nothing on a page says what a picture shows, and no line announces the idea. What is written for someone who cannot see a picture may describe it.
- The founders are named on the Founders page and nowhere else.
- No flavour and no character has more than another: the same words in the same sizes, the same room.
- The main button reads मँगाओ, Get it. There is no form anywhere.
- The site never says that the cans cannot be bought yet.
- Nothing is set in italics or in a face that leans, and no text is smaller than 16 px.
- A can is never laid on a painting as if it stood on something drawn. It stands beside the words.

## Get it and Stock it

There is no form and nothing is stored. Every Get it and Stock it is a plain link that opens WhatsApp on one number, with a message already written:

| Button | The message |
| --- | --- |
| Get it | Hi Chakh-Naa! I want the bhujia that pours. My PIN code is |
| Get it, beside a flavour | Hi Chakh-Naa! I'd like the Peri Peri can. My PIN code is (and so for Pudina and Classic) |
| Stock it | Hi Chakh-Naa! I'd like to stock your cans. My shop is in |

The number is in `content/site.ts` and the messages are in `content/whatsapp.ts`. The visitor can change the message, and nothing is sent until they press send in WhatsApp. A link opens beside the site, and it works with script switched off.

The number is public. It is written out on every page, it is in the address of every button, and it is in this repository, which anyone can read. Someone has to be answering it.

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
| `node tools/mend-earring.mjs` | Draw the moustache man's ears and gold hoops again, in the three pictures he is in and in the outline the pour settles into |
| `node tools/label-earring.mjs` | Draw the same ears and hoops on the two Peri Peri labels for print, and on the six pictures of cans that wear them, in `../labels` |
| `node tools/make-share-picture.mjs` | Draw the picture that comes up when the site's address is sent to someone |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Unit tests |
| `npm run test:browser` | Build the site and the review copy, then run the browser checks in Chrome. Takes about four minutes |
| `node tests/browser/shoot.mjs` | Photograph a page's film at chosen moments, into `tests/browser/shots/`. Its usage is at its head |

The browser checks and the screenshots need Google Chrome on the machine.

## The checks

- Unit tests (`tests/*.test.ts`, 34 of them) cover what can be worked out without a browser: the timeline of a pour, where the opening in the lid is however the can is held, how far the mass must stand off to cover a stage, bringing a can forward, the order the dishes are topped in, the arc from the can to a dish, the strands, the menu, the site's address, the WhatsApp links, how picture files are named, and that the moustache on the two Peri Peri cans is drawn in fine strands.
- Browser checks (`tests/browser/site.spec.ts`) run on the built site, at a phone and a laptop and, for fit, at seven sizes from 360 to 1920 px. For every page: it opens under its own name and loads everything it asks for; nothing hangs off its edge; every pour settles, the canvas clears and the words are shown; the keyboard reaches every button and each is on the screen when reached; an accessibility scan passes; and with motion turned down or script off it is a plain page that can all be read. For each page's own idea: the homepage's lockups, the six cans and each flavour brought forward alone, the can that never lies over a dish's name, the year, the three portraits, the stack. On every page, that what is poured comes out of the opening in the lid. In nineteen windows of every shape, a zoomed desktop and a phone on its side among them, that a flavour's name and sentence on Home are big enough to read and have none of the painting behind them, and that on The cans, Founders and On everything the words stand clear of the pictures. What search engines and shared links are given is checked too, for a site with an address and for one without. And the rules in "The world and the voice".
- `tests/browser/review.spec.ts` runs on the review build from a folder two levels below the root of an address, and fails if a page asks for anything from outside its folder.

Not checked by any of these: a real phone, Safari, Firefox, and a screen reader. The film has only been looked at in Chrome.

## Looking at it before launch

`npm run review` makes a review build in `review/`: a copy of the site for showing to people before the real one is public. Put the folder anywhere that serves files, at any address and in any folder, and open it.

A review build differs from the real one (`npm run build`, in `out/`) in six ways:

- It reaches its own files by paths that start at the page. The real build starts them at the root of the site's address.
- Its pages are files side by side at the top of the folder (`index.html`, `cans.html`, `on-everything.html`, `bikaner.html`, `founders.html`, `shops.html`), and they name each other that way. The real build keeps each page in a folder of its own.
- It carries the WebP pictures only, not the AVIF ones.
- Its scripts and stylesheets are in `next/`, not `_next/`. Some places that serve files leave out or refuse names that start with an underscore.
- Its tab titles end in "(review build)". Nothing on the page itself says so.
- It always asks search engines not to list it, even once the real site has an address, and it leaves out the list of pages, the picture for shared links and the page for an address that is not there.

Its buttons are the real ones: they open WhatsApp on the real number.

Never put a review build where the real site goes.

Where each version can be seen:

| Version | Public address | Private page on Claude | Branch |
| --- | --- | --- | --- |
| Fifth | https://kpareek927.github.io/chakh-naa_site/ | https://claude.ai/artifact/Q6xssRJbds4oaZz4QyAJrZ | `v5-pour` |
| Fourth | https://kpareek927.github.io/chakh-naa_site/v4/ | https://claude.ai/artifact/4xmX3puBTX1URtVyazeH6S | `homepage` |
| Third | https://kpareek927.github.io/chakh-naa_site/v3/ | https://claude.ai/artifact/EpBqCtHYr4hprwe49gSTkt | `homepage-v3` |
| Second | https://kpareek927.github.io/chakh-naa_site/v2/ | https://claude.ai/artifact/EyHav8t3ZSp28d7oBmfTum | `homepage-v2` |
| First | https://kpareek927.github.io/chakh-naa_site/v1/ | https://claude.ai/artifact/G9CSLH3NRbNdAP6gyGFzib | `homepage-v1` |

The public address is served by GitHub Pages from the `gh-pages` branch, and anyone who has it can open it. It has shown the fifth version since 30 December 2026, when Diksha asked for it: "i want the public address to show the current site". The pages ask search engines not to list them. A private page can be opened only by the people it has been shared with. Two earlier takes of the fifth version's homepage are kept as private pages of their own, to compare: the first working stretch (https://claude.ai/artifact/M3yqD1A8BkvMmsXHDsEDz8) and the take with the woven pour that was rejected (https://claude.ai/artifact/U3mm12D66bEnhLxVbAyUzy).

The `gh-pages` branch holds only built files and an empty `.nojekyll`, which tells GitHub Pages to serve them as they are. To renew the public copy after a change, leaving the earlier versions in `v1/` to `v4/` where they are:

```
npm run review
git worktree add ../chakh-naa-pages gh-pages     # the first time only
git -C ../chakh-naa-pages rm -rq -- . ':(exclude)v1' ':(exclude)v2' ':(exclude)v3' ':(exclude)v4'
cp -r review/. ../chakh-naa-pages/ && touch ../chakh-naa-pages/.nojekyll
git -C ../chakh-naa-pages add -A
git -C ../chakh-naa-pages commit -m "Review build of <commit on v5-pour>"
git -C ../chakh-naa-pages push
```

When a new version replaces this one and this one is to be kept beside the others, move it into a folder of its own first. In the worktree, before copying the new build in (this is how the fourth version went into `v4/`):

```
mkdir v5
for item in $(ls -A | grep -vxE 'v[1-5]|\.git|\.nojekyll'); do git mv "$item" v5/; done
```

On Windows, run these in Git Bash. GitHub puts the new copy up within a minute or two. To take the public copy down, delete the `gh-pages` branch or switch Pages off under the repository's Settings.

GitHub lets a browser keep any file for ten minutes without asking for it again. Someone who opened the address a few minutes before a renewal can be shown the page their browser kept, so hand the address out with something new after a question mark (`.../chakh-naa_site/?v=2`): a browser treats that as a page it has never seen. On 30 December Diksha was shown the fourth version's page for some minutes after the fifth had gone up, and asked where the pour was. Pictures are safe from this by their names: see "Stand-ins".

## Before the site goes public

- The site has no address of its own yet. See "Putting it on its own address" below.
- The WhatsApp number is live in every copy of the site. Someone has to be answering it from the day an address is passed round.
- Every picture is still a stand-in. See below. The six print labels still carry the woven moustache: the site's painting and its two Peri Peri cans were redrawn in fine strands, and the labels for print were not.
- Koustubh has not yet read the Hindi. New in this version: बीकानेर में बनी, हम तीन, दुकान में रखो as a page's order, and the list on the On everything page (पोहा, चाट, भेल, खिचड़ी, दही-चावल, उपमा, दाल-चावल, सैंडविच, सीधा मुँह में).
- The founders have not yet seen the three lines written about them (`content/pages.ts`).
- Diksha has not yet gone through the list of what it goes on (`content/pages.ts`), or the wording of the three WhatsApp messages (`content/whatsapp.ts`).
- The three flavour notes in `content/cans.ts` say what the flavour's name promises and nothing more exact. Rewrite them from the first batch.
- Three things on the site say something Diksha has not yet confirmed:
  - that Bikaner fried the first bhujia in 1877 (`content/pages.ts`), told as the town's own claim. It is the popular account, as given in CNN Travel's piece on Bikaneri bhujia and in Wikipedia's article "Bikaneri bhujia";
  - the name read as an order, चख ना, "go on, taste" (`content/site.ts`), which is in the hem of every page;
  - how the can works (`content/pages.ts`): "The lid opens to pour and shuts after." It was written before a pouring can exists.
- How thick a strand is drawn was taken from photographs of other makers' bhujia. A photograph of the supplier's own would settle it.
- There is no price, ingredient, shelf life, address or licence number anywhere on the site, because none has been given.

## Putting it on its own address

Koustubh chose on 30 December 2026 to launch with orders on WhatsApp only: no prices and no checkout. GitHub's terms do not allow GitHub Pages to be used to run an online business, so the real site needs another host. Cloudflare Pages is the one suggested, and nothing has been set up on it yet.

1. In `content/site.ts`, set `url` to the whole address with no slash at the end, such as `https://example.in`. That one line is the switch. Every page stops asking search engines to stay away and gives its own address; `sitemap.xml` lists the six pages; and a link sent on WhatsApp can come up with its picture.
2. `npm run test:browser`. It builds the site and checks all of that against the address.
3. Put what is in `out/` at the root of the address. Never `review/`.
4. Open the address on a phone, tap Get it, and send the link to someone on WhatsApp to see the picture come up.

`public/_headers` tells Cloudflare Pages how long a browser may keep each kind of file, and keeps the host's own spare address (`something.pages.dev`) out of search results. Other hosts ignore it.

The picture for shared links is `public/share/three-cans.jpg`, made from the renders of the cans, so it is a stand-in like the rest. WhatsApp keeps the picture it has for an address: when the cans change, give the file a new name in `share` (`content/site.ts`) and run `node tools/make-share-picture.mjs` again.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/` | The pages. Each is a few lines: the shell, the page's film, and the last order |
| `film/` | What the films share: the engine, the timeline, the pour, the strands, the shapes the pour settles into, and the homepage's own film |
| `cans/`, `everything/`, `bikaner/`, `founders/`, `shops/` | One page's film each: a component and a stylesheet. A stylesheet holds every placement for a phone and for a wide window, so changing a composition means changing one file. A small window that is wider than it is tall, such as a desktop zoomed in, takes the wide placement |
| `home/` | The last order, which every page ends with |
| `carriers/` | The few things words sit on: the button, which is the site's only outlined shape, the stamp, and Hindi with its English beside it |
| `chrome/` | What frames every page: the menu, the hem, and the shell that puts them round a page |
| `pictures/` | The picture component and the register of every picture |
| `content/` | Every word on the site, Hindi and English side by side. `home.ts` and `pages.ts` hold the pages' words, `cans.ts` the flavours, `whatsapp.ts` the messages |
| `art/` | Originals. `sources/`, `label-art/`, `cut-outs/` and `fonts/` are as delivered and never edited by hand; the two Peri Peri cans in `cut-outs/` have been mended by script (see "Stand-ins"). `drawings/` holds what the site cuts its pictures from. `sources/` also keeps what has been replaced: the painting and the two Peri Peri cans with the woven moustache |
| `public/pictures/` | Sized pictures, written by `npm run pictures`. Not committed |
| `tools/` | The scripts that cut pictures and typefaces, trace the paintings, draw in strands, make the review build, and serve a built site |
| `tests/` | Unit tests, browser checks and the screenshot script |
| `docs/` | The design documents and the implementation plans of earlier versions |

Lengths inside a scene are in container units: 1cqw is a hundredth of the stage's width and 1cqh a hundredth of its height. A scene is measured without its contents, so one that has to be as tall as what is in it, as three are when the film is off, says so in its stylesheet.

## Stand-ins

Every picture on the site holds the place of art that does not exist yet: the artist's reworked drawings, and photographs of the real cans. Each is flagged in `pictures/register.json` with a line saying what replaces it, and `npm run pictures -- --stand-ins` prints the list. Nothing on that list should go live without a decision.

Twelve pictures are on the site. Three are cut from the label art: the moustache man, the tiger, and the rain over the city with the man and his umbrella. Six are renders of the cans. The year is drawn by script in strands. The fish on the seam under the menu and the camel on the page for a wrong address are small drawings made by script in the hand of the labels. Fifteen more pictures from earlier versions are still in the register and are not on any page.

The two Peri Peri cans in `art/cut-outs/` were delivered a second time on 30 December 2026. Diksha had asked for the moustache in the fine texture, the painting was redrawn, and the cans still showed the label's fat weave beside it: "also the moustache is not fixed?" The moustache was redrawn in strands on the flat print label and both cans were rendered again by the script that made the first six, which gives back the first cans exactly from the first labels, so nothing but the moustache differs. That work is kept with the labels, not in this repository (`scripts/fine7.py` there). The first two cans are in `art/sources/` as `chakh-naa-peri-peri-200g-woven.png` and `-100g-woven.png`.

The moustache man's earring was drawn where his earlobe should be, so it hung from nothing. Koustubh saw it on 30 December 2026, and after two rings drawn in its place: "Look at a real earring and then redesign it". Shown a pair of gold discs and a sketch of hoops, Koustubh chose the hoops. So he now wears a thin gold hoop in each ear, after [a man in Jaisalmer with a turban and a moustache like his](https://commons.wikimedia.org/wiki/File:Man_jaisalmer_turban.jpg) (photograph by Joseph Morris). His ears used to run down behind the moustache; they are shorter now and end in a lobe, so the hoops hang clear of it. `tools/mend-earring.mjs` does this in the painting and on both Peri Peri cans, and takes the first ring out of the outline the pour settles into. The three pictures as they were are in `art/sources/`, named `-no-lobe.png`. `tools/label-earring.mjs` draws the same on the two flat Peri Peri labels, which are kept beside this repository in `../labels/round-6-current-print-labels/`, and wraps the change round every Peri Peri can in the pictures there. The eight files as they were are in `../labels/round-6-before-the-hoops/`. How an ear and a hoop are drawn is in `tools/ears.mjs`, which both use. The print-ready PDF is not on this computer and still has the first ears and the one ring.

A picture's files carry a mark of their original in their names: `can-peri-peri-200g-733.7d922302.webp`. `tools/picture-mark.mts` makes the mark and `pictures/files.mts` says why: a picture that changes must not keep its address, or a browser goes on showing the one it kept. Change `RECIPE` in `tools/picture-mark.mts` if the way pictures are cut changes.

To replace a drawing, put the new PNG, on a clear ground, in `art/drawings/` under the same name, set its size and origin in `art/drawings/pieces.json` in units, and run `npm run pictures`. If it is one the pour settles into, run `python3 tools/make-film-art.py` as well, so that the bhujia settles into the new picture's own bhujia.

## Typefaces

Rozha One, Tiro Devanagari Hindi and Anton, all under the SIL Open Font License. The originals and their licences are in `art/fonts/`. `tools/subset-fonts.py` cuts them down to the scripts the site uses and writes them to `public/fonts/`.

Rozha One is the display face in both scripts. Its Hindi has a hairline for a top line, which is why a topping on the On everything page sits behind the letters and not on them. Tiro Devanagari Hindi is for sentences, except that in a wide window the one line under a flavour is in Rozha One: thin letters were hard to read beside the paintings (Koustubh, 30 December 2026). Anton is the can's own face: the wordmark, the stamp, the WhatsApp number, and the English half of a button or a row of the menu. It is cut to capitals and figures only, so anything set in it is set in capitals. There is no handwriting face, and the site has no italics.
