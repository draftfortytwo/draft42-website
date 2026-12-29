# draft42 website

The draft42 homepage and About page, built with React and Vite.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # local preview that updates as you edit
npm run build    # finished site in dist/
npm run format   # tidy the code
```

## Where things are

| To change                                                   | Edit                                 |
| ----------------------------------------------------------- | ------------------------------------ |
| Projects: names, descriptions, logos, the pieces in folders | `src/data/projects.js`               |
| Words in a section                                          | its file in `src/components/`        |
| The day marks in the logo story                             | `src/data/marks.js`                  |
| How the glass logo feels                                    | `TUNE` in `src/effects/heroGlass.js` |
| Colours, fonts, spacing                                     | `src/styles/`                        |

`src/components` holds the page. `src/effects` holds the scroll animations, one file per section. They write to
the page directly rather than through React state, because they change something on every frame. `src/shaders`
holds the glass, the paper and the amber line.

The About page opens at `#about-draft42`. Add `?line=7` to the address to repeat the same path of the amber line.

## House rules

- Typeface: Google Sans Flex (SIL Open Font License).
- Icons: Phosphor only, from `@phosphor-icons/react`.
- Scrolling must stay smooth: no blur filters over moving parts, and nothing is drawn while nothing moves.

## Publish

Pushing to `main` builds the site. To publish it on GitHub Pages, switch Pages on once under **Settings > Pages >
Source > GitHub Actions**, then run **Actions > Build and deploy > Run workflow**. Later pushes to `main` publish by
themselves.

A Pages site is public on the internet even when this repository is private. `index.html` has a `noindex` line that asks search engines to stay away; remove it at launch.

## Still placeholders

The Contact section, the project descriptions and pictures, and the file types on the pieces in the folders.
