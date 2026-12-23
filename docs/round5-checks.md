# Round 5 crossing checks

[Watch the 8.6-second finish](screens/round5-finish.mp4). Playwright recorded Chrome at 1600 × 900 and 25 fps. The recording uses an isolated demo session with a December 2027 browser date, a click to increment the counter from 99 to 100 and scripted native scrolling. All 215 frames decoded.

| Chrome 159 viewport | Under the banner | Beyond the line |
| --- | --- | --- |
| 390 × 844, 3× density, CSS-size capture | [Crossing](screens/round5-mobile-crossing.png) | [Fireworks](screens/round5-mobile-fireworks.png) |
| 2560 × 1440, 2× density, device-size capture | [Crossing](screens/round5-desktop-crossing.png) | [Fireworks](screens/round5-desktop-fireworks.png) |

## Crossing and replay

- The skier passed behind the cloth and in front of the checks in both sets of captures. The two tracks stayed vertical on the final stretch, centered at x = 195 and x = 1280 CSS pixels respectively. At rest, the skier’s bounding box cleared the bottom of the line by 6.7 and 24.7 CSS pixels.
- Forward and reverse visits to the same scroll offsets reproduced the same transforms. Moving a few pixels across the stripe repeatedly triggered just one show. Reversing more than 12 CSS pixels above the line re-armed the display, including during an active show.
- Zero, three and six completed goals produced three, four and five bursts respectively. At six goals the measured interval from the first burst starting to the last fading out was 2.12 seconds at both widths. The skier sprayed snow while braking and finished facing forward.
- With reduced motion, Chrome at both widths and Playwright WebKit 27.2 at 390 showed the stopped skier beyond the line, one static firework and zero running animations.

## Regression checks

- The build and all ten Node tests passed. Chrome sampled 401 scroll positions per viewport at 320, 390, 820, 1440 and 2560 CSS pixels. The skier stayed inside the viewport horizontally and clear of headings, postcards, controls, closing line and count. At 390 the minimum horizontal edge clearance was 4.8 CSS pixels. All six centered mission stops fit at both target widths.
- Touch emulation, wheel scrolling, keyboard navigation, target month order and ties, saved milestones, counter limits, reset and reload passed. The downloaded PNG was 1170 × 2532 with the upper 650 pixels clear for a clock.
- The built site loaded at the root and at `/trail-map-2027/`. The full Chrome pass at each target size used 26 distinct HTTP paths under the project prefix with no failed requests, page exceptions or console errors. The mobile keyboard and cover navigation checks also passed in WebKit.

Physical phones, iOS Safari and live Pages hosting for this revision remain unverified.
