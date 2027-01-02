# draft42 website

The draft42 homepage, About page and project pages, built with React and Vite.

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
| Project pages: words, pictures, quote                       | `src/data/projectPages.js`           |
| Services: names and descriptions                            | `src/data/services.js`               |
| Menu and breadcrumbs: names and icons                       | `src/data/menu.js`                   |
| Client quotes and logos, on the homepage and the About page | `src/data/testimonials.js`           |
| Team: names and photos on the About page                    | `src/data/team.js`                   |
| Words in a section                                          | its file in `src/components/`        |
| The day marks in the logo story                             | `src/data/marks.js`                  |
| How the glass logo feels                                    | `TUNE` in `src/effects/heroGlass.js` |
| Colours, fonts, spacing                                     | `src/styles/`                        |

`src/components` holds the page. `src/effects` holds the scroll animations, one file per section. They write to
the page directly rather than through React state, because they change something on every frame. `src/shaders`
holds the glass, the paper and the amber line.

A project page opens at `#project-` and the project's name, such as `#project-4good-ai`. A project gets a page once it has
an entry in `src/data/projectPages.js`; its folder on the homepage then opens it.

The About page opens at `#about-draft42`, and holds the 42 days logo story. Add `?line=7` to the address to repeat the same path of the amber line.

## House rules

- Typeface: Google Sans Flex (SIL Open Font License).
- Icons: Phosphor only, from `@phosphor-icons/react`.
- Scrolling must stay smooth: no blur filters over moving parts, and nothing is drawn while nothing moves.

## Publish

The site is live at https://draftfortytwo.github.io/draft42-website/. Every push to `main` builds and publishes it, using
`.github/workflows/deploy.yml`. In **Settings > Pages**, the source must stay on **GitHub Actions**.

`index.html` has a `noindex` line that asks search engines to stay away. Remove it at launch.

## Still placeholders

The Contact section, the approach text and the quote on the 4good.ai page, the project descriptions and pictures, and the file types on the pieces in the folders.
