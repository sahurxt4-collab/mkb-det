# Pakping's Birthday Scrapbook · สมุดวันเกิดวาดมือของ Pakping

A hand-drawn, interactive birthday journal. Static site — no build step, no external requests.

```
open index.html            # or:  python3 -m http.server  →  http://localhost:8000
```

## Pages
| Page | Interaction |
|---|---|
| หน้าปก / Cover | layered paper parallax (follows the mouse & scroll), balloons bob, flowers sway |
| เป่าเทียน / Make a Wish | tap each flame to blow out the candles (smoke puff), confetti when all 5 are out |
| ของขวัญ / Little Gifts | tap a box: the lid pops off and a wish note rises out |
| ความทรงจำ / Memories | polaroids tilt toward the pointer, tap to flip and read the back |
| จดหมาย / Letter | the envelope flap unfolds, the letter slides out and unfolds below |
| ลูกโป่ง / Balloons | tap balloons to pop them and reveal little wishes |

Top-right stickers: **EN / ไทย** language switch (remembered) and an optional soft chime sound (off by default).
Keyboard and screen readers work throughout; `prefers-reduced-motion` gets a still version.

## Personalising
* **All text** (Thai + English) lives in `js/content.js` → `STR.th` / `STR.en`.
* **Real photos:** drop images in `photos/` and set `photo: 'photos/xxx.jpg'` on an entry in `CONTENT.memories`.
  The drawn scene is used whenever `photo` is empty.
* Gift colours, balloon colours and words are also in `content.js`.

## How the art works
Every illustration is original SVG generated in `js/art.js`, drawn by the same "hand":
one warm-brown pencil outline (`#rough` filter: wobble + pencil grain), watercolour fills that are
slightly mis-registered from the outline (`#wc` filter: bleed, granulation, darker rim), and diagonal
coloured-pencil hatching for shade. Shapes come from seeded jittered points, so nothing is perfectly regular.
Page borders and underlines are re-sketched to size by `main.js`.

## Fonts (self-hosted, SIL OFL — see `fonts/OFL-LICENSE.txt`)
English: Caveat, Caveat Brush, Patrick Hand · Thai: Mali, Itim.
Thai and Latin subsets are split by `unicode-range`; Thai line breaks are left to the browser's Thai
dictionary (`word-break: normal`), with `text-wrap: balance` on short messages.

Palette: Paper Cream `#FFF8EE` · Pastel Pink `#F6C5D3` · Dusty Rose `#E8A6B8` · Soft Lavender `#DED5F2` ·
Butter Yellow `#F8E7A9` · Sage Green `#C9D8BE` · Warm Brown `#80665D`.
