# Round 4 local checks

The captures use demonstration progress in an isolated browser session. Mission 06 shows 99 people helped. The final increment takes the board to six completed goals.

| Chrome 159 viewport | Mission 06 | Finish |
| --- | --- | --- |
| 390 × 844, 3× density, CSS-size capture | [Mobile mission](screens/round4-mobile-mission.png) | [Mobile finish](screens/round4-mobile-finish.png) |
| 2560 × 1440, 2× density, device-size capture | [Desktop mission](screens/round4-desktop-mission.png) | [Desktop finish](screens/round4-desktop-finish.png) |

[Watch the last increment and descent](screens/round4-finish.mp4). Playwright recorded the browser at 1440 × 810 and 25 fps using a button click and scripted native scrolling.

## What was checked

- The build and all eight Node tests passed, including paired track separation, reversible turns, the final skid and reduced motion.
- At both target widths the underline moved from 01 to 02 and the nearer trees drifted farther than the peaks. The title, scene, postcard and controls entered in sequence. Returning to the same scroll positions restored the same skier transforms.
- Each of two arrivals produced one cloth transition and one burst of 20 particles. Only the completed board showed a continuous cloth wave and full glow. All six goals survived reload. Decrementing the people counter restored five completed goals. Reduced motion left zero running animations, with static scenery and a readable banner.
- At 201 scroll positions per width, the skier cleared headings, art, controls, count and closing line at 390, 768, 820, 1440 and 2560 CSS pixels. An early high-density screenshot missed the cloth. After limiting the track surface to 1.5 viewport heights and reducing the size of the sparkle layers, the banner was visible in five consecutive 5120 × 2880 arrival captures.
- The local build served at both the root and `/trail-map-2027/`. All 24 project request paths stayed under that prefix during the full browser pass. Chrome reported no failed requests, HTTP errors, page exceptions or console errors. Touch emulation, wheel, keyboard, month editing, ties, reset, older stored progress and the actual 1170 × 2532 wallpaper download passed. The wallpaper retained the upper 650 pixels of clock clearance. A separate mobile keyboard pass in Chrome and WebKit covered focus, menu dismissal, month edits and cover navigation.

During a separate four-second scroll in headless Chrome, the 95th percentile of the JavaScript draw callback duration was 0.1 ms at both target sizes. There were four gaps over 35 ms between callbacks at 390 and none at 2560. The app scheduled no extra draw calls during a 650 ms idle sample. CSS snowfall runs independently.

These are local browser checks. Display frame rate, physical phones, iOS Safari and production hosting of this revision remain unverified.
