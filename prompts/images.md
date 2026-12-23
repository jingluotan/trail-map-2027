# Image prompts (OpenAI image generation)

All six goal images share one style so they read as a set of postcards from the same trail.
Paste the **style block** after each scene prompt. Generate at 1024x1536 (portrait) for goal panels.

Rules for every image: no readable text, no logos or trademarks (no JHU seal or shield, no ski resort or brand names, no conference names), no recognizable faces. People appear small, from behind, or out of focus.

## Style block (append to every prompt)

> Style: quiet editorial illustration with the feel of a fine risograph print on warm off-white paper. Limited palette of deep navy (#1C2733), warm paper white (#F4F1EA) and a single amber accent (#E8A33D) used only for light. Early morning light, soft and clear. Lots of empty space, calm composition, subtle paper grain, faint topographic contour lines worked into the background. No text, no logos, no visible faces. Premium, hopeful, still.

## graduate

> A graduate in cap and gown seen from behind, walking across a wide outdoor stage toward a podium on a bright May morning. Red-brick academic buildings with white columns blurred in the background, rows of empty folding chairs in the foreground. In one hand a phone held up on a video call, its screen glowing amber. Generic university setting with no crests, banners or lettering.

## phd

> A desk by a window just before sunrise. An open laptop shows a blurred email with a single amber highlighted line (no readable words). A cold cup of coffee, a stack of printed papers with handwritten margin notes, a pen. A hand rests flat on the desk beside the laptop, not typing, as if the person has just read something important. Snowy rooftops outside the window.

## ski

> Four skiers seen small and from behind, standing at the top of a wide groomed run in the Colorado Rockies, poles planted, looking down the valley. Pine trees dusted with snow, jagged peaks behind, late afternoon sun turning the snow edges amber. Long shadows on the slope. Plain unbranded jackets and helmets, no resort signs, lift logos or trail markers with names.

## paper

> A single printed research paper lying on a wooden table, title and text blurred into soft gray lines so nothing is readable. Down the margin, a column of small hand-drawn checkmarks next to numbered steps, the last check drawn in amber. Beside it, a laptop showing an abstract diagram of connected nodes in a chain. Window light from the left.

## internship

> A bright, open office on a summer morning seen from a doorway. One person from behind sets a backpack down at an empty desk with a new laptop still half in its box and a blank lanyard badge (no logo, no text) on the desk. Tall windows with a city skyline in soft haze. Plants, clean lines, warm amber sunlight across the floor.

## help100

> A long wall covered in a neat grid of small hand-sized cards, each a tiny sketch of a different website or app screen drawn in navy ink. Most cards are plain; about a third glow faintly amber as if finished. A person seen from behind pins the next card to the wall. The grid continues out of frame. No readable words on any card.

## Cover image (1600x900)

Generate at 1536x1024 (landscape), then crop and upscale to 1600x900 for the entry. Keep the important parts inside the center 16:9 area.

> A wide landscape illustration of a hand-drawn trail map on warm off-white paper. Faint navy topographic contour lines cover the page. A single dashed navy trail winds from the upper left down to the lower right across a stylized mountain, passing six small round markers. The first part of the trail is filled in solid amber and glowing softly, the rest still dashed. Tiny suggestions near the markers: a mortarboard, a pair of skis, a sheet of paper with a checkmark, a laptop, an envelope, a cluster of small cards. Clean empty area in the left third for a title to be added later. Morning light, calm, premium, hopeful. Same palette and style as the style block. No text, no logos, no faces.

Title text ("Trail Map 2027") is added in the site or in a design tool afterward, not by the image model, so the type matches the board.

## Round 3 summit panorama

Use `public/img/ski.webp` and `public/img/cover.webp` as style references. Export the wide panorama to `public/img/dawn.webp` at 1920 × 1080. The page adds the title and subtitle.

> A completely new wide 16:9 landscape illustration, full bleed, for the hero of a premium illustrated ski trail story. The two supplied examples are style references only for the tactile navy ink crosshatching, amber sunlight, fine stippling, quiet risograph texture, faint topographic contours on ivory paper. Make a beautiful, original, expansive alpine panorama. We stand on the upper rim of an immaculate Colorado ski run at DAWN with one solitary small skier seen from behind slightly crouched, ready to start. Position this one skier horizontally centered, low in the image at 74% height, taking up around 11% of the full canvas height. Amber jacket, navy helmet and trousers. Two VERY clearly separate parallel skis, visible tails on the snow pointing toward viewer with a clean white gap between, two distinct ski poles, one in each hand, planted wide on either side. No other people. A low circular gold sun slightly right of center over hazy layered distant Rocky Mountains, morning mist at the horizon, amber glints on peaks and snow-dusted evergreens on both sides frame a luminous central valley. White snowfield falls away in foreground with long fine shadows. Keep upper third airy warm pale ivory sky with only a few extremely faint contour lines, room for our own typography later. One restrained palette, dark navy (#1C2733), pale warm paper (#F4F1EA) and golden amber (#E8A33D) highlights only. No trails or dashed lines, no map icons, no lettering, no text, no logos, no border. Editorial print illustration, cinematic spaciousness.
