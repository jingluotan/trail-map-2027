# Concept

## Title
**Trail Map 2027**

Subtitle on the page: *Keyu's year, one run at a time.*

## The angle
The board is a trail map of 2027. Twelve months run top to bottom like a ski run, and each goal is a marker on the trail at the month it should happen. A normal collage shows what you want. This one shows where you are on the way there, and the trail fills in as Keyu ticks things off.

It also borrows from the one goal that is literally a mountain (Colorado), so the metaphor is earned rather than pasted on.

## Signature interactions (do these three, do them well)

1. **Scrub the year.** A thin vertical timeline on the right edge, Jan to Dec 2027. Drag it (or scroll) and a small light moves down the trail. Goals near the current month come forward: slightly larger, sharper, full color. Goals far from it sit back, smaller and desaturated. On load the light sits at today's date.

2. **Depth that follows you.** The map is three layers: contour lines at the back, the trail in the middle, goal markers in front. Cursor position (desktop) or device tilt (phone, with a tap-to-enable prompt on iOS) shifts the layers by different amounts, a few pixels at most. It should feel like a printed map with real thickness, not a 3D effect.

3. **The trail fills as you tick.** Each goal card has its 3-4 milestones as a checklist. Ticking one inks in that share of the trail segment leading to the goal (outline becomes solid amber). When all milestones are done the marker gets a quiet glow and a small date stamp ("done, May 2027"). Help 100 uses its counter instead: the segment fills in proportion to people helped.

Drag to rearrange stays: markers can be dragged sideways off the trail line to make room, but they stay anchored to their month vertically. Layout and checkmarks save in localStorage. Reset button lives in a small menu, not on the main view.

Opening a goal shows: title, scene, phrase, image, milestones, progress. That panel is secondary. The map is the product.

## Goal positions on the trail (defaults, Keyu can edit)
| Goal | Month | Note |
|---|---|---|
| ski | Feb 2027 | Colorado season |
| phd | Mar 2027 | offers usually land Feb to Apr |
| graduate | May 2027 | JHU commencement |
| internship | Jun 2027 | summer |
| paper | Sep 2027 | placeholder, set to the real deadline |
| help100 | Dec 2027 | runs all year, finish line at the bottom |

These months are guesses except graduation. Ask Keyu to confirm before ship.

## Visual style

**Mood.** Early morning on a mountain before anyone else is up. Calm, clear, a bit cold, hopeful. Premium comes from restraint and spacing, not from gradients or glass.

**Palette.**
- Snow (background): `#F4F1EA` warm off-white paper
- Ink (text, contour lines, trail outline): `#1C2733` deep navy
- Contour (faint lines): `#1C2733` at 8-12% opacity
- Dawn (the one accent: filled trail, glow, active month): `#E8A33D` amber
- Dark mode: swap to background `#10161D`, ink `#E9E4D8`, amber stays

One accent only. No second bright color.

**Type.**
- Display (title, goal titles): a serif with some character, e.g. *Fraunces* or *Instrument Serif*.
- Body and UI (scenes, milestones, months): a clean grotesk, e.g. *Inter* or *Geist*.
- Months and counters in tabular figures, small caps or uppercase with letter-spacing, like map labels.

**Shapes and detail.**
- Contour lines drawn as thin SVG paths, generated once, very subtle.
- Trail: a single 2px dashed navy line that turns solid amber where completed.
- Markers: small circles with the goal title set beside them like a map label. No boxy cards on the map.
- Images appear only inside the opened goal panel and in the cover, framed like postcards with a thin border and a little paper shadow.
- Motion: slow and eased (300-600ms), nothing bouncy. Respect `prefers-reduced-motion` (no parallax, instant fills).

**Phone.** The trail runs top to bottom and the page scrolls; scrolling is the scrubber. The timeline rail becomes a thin progress line on the left.

**Wallpaper export (1170x2532).** The trail map with current progress, title at top, no UI chrome, safe area clear at the top for the clock.
