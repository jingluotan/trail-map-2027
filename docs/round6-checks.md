# Round 6 checks

Headless Edge 159 through Playwright, against the built `dist/` on a local server. The browser date was the real one, 22 December 2026, so Ski Colorado reads "in 41 days". The demo session had two Ski milestones, one PhD milestone, 12 people helped and a short note.

| Viewport | Hero | Mission | Between missions | Lift | 2027 so far | Finish note |
| --- | --- | --- | --- | --- | --- | --- |
| 390 × 844, 3× | [hero](screens/round6-mobile-hero.png) | [mission](screens/round6-mobile-mission.png) | [scenery](screens/round6-mobile-scenery.png) | [lift](screens/round6-mobile-lift.png) | [strip](screens/round6-mobile-sofar.png) | [finish](screens/round6-mobile-finish.png) |
| 2560 × 1440, 1× | [hero](screens/round6-desktop-hero.png) | [mission](screens/round6-desktop-mission.png) | [scenery](screens/round6-desktop-scenery.png) | [lift](screens/round6-desktop-lift.png) | [strip](screens/round6-desktop-sofar.png) | [finish](screens/round6-desktop-finish.png) |

## What was checked

- All 15 Node tests passed and the build succeeded. New tests cover the countdown chip, next step, the 2027 so far numbers, the note limit and scenery placement.
- At both widths, no trail-side piece overlapped a panel, the stats strip, the intro or the finish content. There was no horizontal overflow and no console error or page exception.
- All twelve month signs appeared at both widths. The slalom flags, chairlift, lodge and pine groves also appeared at both widths.
- At 390 the facts line sits under the intro and the dawn image fades into paper above the scroll cue, so neither bottom row touches the skier. At wider sizes the facts line stays above the scroll cue.
- Ticked milestones still ink the tracks amber. Each mission's ticks fill the stretch leading into that mission from its start, as in round 5. The scenery capture sits between missions 01 and 02. The PhD stretch there is a quarter amber for its one ticked milestone. Ski's two ticks fill the first half of the run from the summit.
- The skier holds its lane past the stats strip, then carves into the gate. It parks at the same point as before, so the gate and fireworks stay in view and the note sits below them.
- With reduced motion the chairs hold still on the cable. Chairs move by `transform` only, and only while the lift is on screen.
- The note saved, survived a reload and printed under the last postcard on a 1170 × 2532 wallpaper. With a note, the run on the wallpaper is 85 px shorter so the text clears the lock-screen buttons. Without one, the wallpaper is unchanged.

Physical phones, iOS Safari and a frame-timing trace were not checked in this round.
