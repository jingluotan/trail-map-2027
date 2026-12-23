# Trail Map 2027

A skier follows the native scroll position through six goals for 2027. Scroll either way with touch, a wheel or the keyboard. Use Trail options to jump to any mission. Reduced motion snaps the skier to the nearest stop, with all panels visible and snow spray disabled.

## Run locally

Use Node 18 or newer. There are no package dependencies to install.

```sh
npm test
npm run build
python -m http.server 8080 --directory dist --bind 127.0.0.1
```

Open [the summit](http://127.0.0.1:8080/) or [the cover](http://127.0.0.1:8080/cover.html). The build copies the static site into `dist/`. Both pages use relative paths for local and project hosting.

## Plan the year

- Edit a mission’s month to move it along the run. Its selector keeps focus and the panel stays at the same height in the viewport. Missions and wallpaper postcards sort by month, then saved horizontal position, then goal ID. Dragging and tilt were retired so the order follows the calendar and touch stays available for native scrolling.
- Mark milestones to ink the route to each stop. The people counter accepts 0–100. Checking a checkpoint sets the count to that threshold. Unchecking it sets the count one below the threshold.
- Changes stay in this browser under `trail-map-2027.v1`. Existing months, postcard positions, checks, completion dates and counts load directly. Invalid entries fall back individually. **Reset layout** restores original months and postcard positions while keeping progress.
- **Save wallpaper** downloads a local 1170 × 2532 PNG. The top 650 pixels leave room for a lock-screen clock.

## Content and artwork

`copy/copy.json` supplies the board title, subtitle and six missions. Each goal ID selects its portrait in `public/img/` for the panel and wallpaper. Local SVG postcards stand in for unavailable portraits. The typefaces and their OFL licenses are in `public/fonts/`.

[Illustration prompts](prompts/images.md) cover the six scenes, the 1600 × 900 cover and the 1920 × 1080 dawn panorama. [The skier](public/skier.svg) leaves a pair of tracks that turn amber with progress. Each mission also shows why it matters, a countdown to its month and the next unticked milestone. Month signs, pines, a chairlift, slalom flags and a lodge line the run between missions. A 2027 so far strip sits before the finish, and a note to future me (saved in this browser, 140 characters) prints on the wallpaper. See the [round 6 checks](docs/round6-checks.md), the [finish checks and captures](docs/round5-checks.md) and [recorded finish](docs/screens/round5-finish.mp4).

## GitHub Pages

For the intended project URL `https://jingluotan.github.io/trail-map-2027/`, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. On pushes to `main`, the [workflow](.github/workflows/pages.yml) runs tests, builds the site and uploads `dist/`. The deployment job uses the `github-pages` environment and the Pages and OIDC write permissions described in [GitHub’s custom Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
