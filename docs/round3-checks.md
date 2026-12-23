# Round 3 local checks

Built with `npm run build` and passed all six `npm test` cases. Tested the built files over loopback HTTP at both `/` and `/trail-map-2027/`. The production workflow has not run.

## Browser evidence

Headless Chrome 159, using Playwright. At each target width the whole panel fit above the bottom edge and below the header at all six centered stops. The skier alternated right and left. Inspecting the captures showed separate skis and clear space between the skier, text and postcards.

| Viewport | Density | Skier center x in CSS pixels | Summit | First stop | Second stop |
| --- | --- | --- | --- | --- | --- |
| 390 × 844 | 3×, captured at CSS size | 353 / 37 | [Mobile](screens/mobile.png) | [Ski](screens/mobile-mission-01.png) | [PhD](screens/mobile-mission-02.png) |
| 2560 × 1440 | 2×, captured at device size | 2025 / 535 | [Desktop](screens/desktop.png) | [Ski](screens/desktop-mission-01.png) | [PhD](screens/desktop-mission-02.png) |

- Tested native Chrome touch input through CDP, wheel, Page Down, tap and keyboard activation. Returning to the same scroll offsets reproduced the same skier transforms on the turn and at the stop. Reduced motion kept all six missions visible with zero lean and no spray.
- Checked 201 evenly spaced scroll positions per viewport at 390 × 844, 768 × 1024, 820 × 900, 1440 × 810 and 2560 × 1440. No skier bounding box intersected a heading, figure, controls, closing line or end summary in those samples.
- Moved skiing to September alongside the paper goal. Its selector stayed within 2 CSS pixels of its previous height. The order used saved positions to break the tie. The month, checked milestone and people count survived reload. Reset restored chronology and kept the checks and count after another reload. Preexisting v1 data loaded at the root.
- Checked counter limits, threshold toggling and route fill at 1 of 4 milestones and 42 of 100 people. Downloaded [the wallpaper](screens/wallpaper.png) from the finish and a changed copy from the header. Both decoded as 1170 × 2532 PNGs with light contours across the upper 650 pixels.
- All 21 distinct HTTP paths at each target width stayed under the project prefix, including the [cover](screens/cover.png), JSON, three font files, eight WebPs and skier. There were no HTTP errors, page exceptions or console errors. A second 390px keyboard check in Chrome 159 and Playwright WebKit 27.2 covered Escape, mission navigation, Tab, selector focus through reordering, return to summit and opening the cover, with no failed requests.
- Parsed the Pages workflow locally and checked its main push trigger, artifact directory, job dependency, environment and deploy permissions. The [setup instructions](../README.md#github-pages) describe the repository setting.

## Motion

[Recorded Chrome descent](screens/descent.mp4) from the summit through Mission 02, 1440 × 810 at 25 fps, 8.8 seconds. The recording uses scripted native scrolling.

A separate four-second scripted scroll measured the app’s animation callback using frame timestamps and `performance.now()`. The table counts gaps over 35 ms between callbacks and any further callbacks during a 650 ms idle interval.

| CSS width | DPR | Draw calls | Median gap | 95th percentile gap | 95th percentile JS time | Gaps over 35 ms | Idle calls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 390 | 3 | 1174 | 3.3 ms | 3.4 ms | 0.1 ms | 2 | 0 |
| 2560 | 2 | 1148 | 3.3 ms | 3.4 ms | 0.1 ms | 1 | 0 |
| 1440 | 1 | 1200 | 3.3 ms | 3.4 ms | 0.1 ms | 0 | 0 |

These timings measure JavaScript scheduling and execution in headless Chrome. Display frame rate, physical touch devices, iOS Safari and live Pages hosting remain unverified.
