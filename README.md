# Surabhi Lambe: travel sketchbook

My portfolio. A leather sketchbook opens into a paper globe under the northern lights. Pick a place and the globe folds into its page and draws it. Scroll down for art, resume, projects, about, blog and a contact form.

**Live site:** [srl2002.github.io/canvas-and-code](https://srl2002.github.io/canvas-and-code/)

## Change the words or pictures

No tools needed. Edit one of these two files (GitHub's pencil button works), save to `main`, and the site updates in about a minute.

| To change | Edit |
|---|---|
| Intro, places, about, art, resume, projects, contact, links | `js/content.js` |
| Blog posts | `js/blog-data.js` |

### Add a painting or sketch

1. Upload the photo to `images/`, for example `images/lake.jpg`. Under 500 KB keeps the site quick ([squoosh.app](https://squoosh.app) shrinks photos).
2. In `js/content.js`, find `art` and add the piece to its category:

```js
{ category: "Paintings", cover: "brush", pieces: [
  { title: "Lake at dusk", year: "2026", image: "images/lake.jpg", story: "Painted from the bank in one evening." },
] },
```

The first piece becomes the cover of the category, and clicking it opens the rest. To add a category, copy a line and rename it.

### Add a blog post

Copy the template at the bottom of `js/blog-data.js` to the top of the list and fill it in.

### Change a place

The title and text of Jodhpur, Kerala and Northern lights are in `js/content.js` under `journey`. Their 3D sketches are drawn in `src/world/places.js`, and their position on the globe is in `src/world/book.js`, so a new place means changing the code and running the build below.

## Change the design or the 3D scene

This part needs [Node.js](https://nodejs.org).

```
npm install
npm run build
```

| Folder | What is in it |
|---|---|
| `src/pages.jsx`, `src/style.css` | The journal pages and their look |
| `src/covers.jsx` | The drawings on empty art categories |
| `src/journey.jsx` | The globe and its places at the top |
| `src/world/` | The northern lights, lake, book and globe |
| `js/site.js`, `js/world.js`, `css/style.css` | Made by the build. Do not edit by hand |

The build also copies the words from the two content files into `index.html`, so they show before the scripts load and search engines can read them. The site itself always uses the latest content files, even if the build has not been run.

To see it on your own computer, run `npx serve` in this folder.

## How it behaves

- Visitors who ask their device for less motion get still scenes instead of animation.
- If a browser cannot show 3D, a picture of the globe takes its place and everything else works.
- The site is hosted on GitHub Pages from the `main` branch.
- The contact form is sent through [Formspree](https://formspree.io).

## Made with

[Astryx](https://github.com/meta/astryx) components, [three.js](https://threejs.org), [D3](https://d3js.org) with [Natural Earth](https://www.naturalearthdata.com) map data, and the Figtree and Reenie Beanie fonts.

The code is free to reuse with credit (MIT). Paintings, writing and photos © Surabhi Lambe. All rights reserved.
