# 🌻 Sunnybrook Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zamrdzhu/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zamrdzhu/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![makefun](https://img.shields.io/badge/make.fun-bounty-brightgreen)](https://make.fun)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A complete little gardening game that plays offline in a desktop browser —
plant seeds, water the beds, pull weeds, harvest ripe crops and sell them
through four seasons. Built for the make.fun **best-gardening-game**
bounty (`best-gardening-game-20261201-2200`).

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server — no build step, no network requests).

- **Plant** — pick a seed from the seed inventory on the left (keys 1–6),
  then click an empty bed.
- **Water** — choose the watering can (W) and click a bed. Wet soil carries
  to the next day; dry soil stops growth. Refill the can at the pond.
- **Harvest** — choose the hand tool (H) and click a ripe crop to sell it
  instantly. Click a weed to pull it.
- **End Day** — press Space or the "End Day" button. Crops grow overnight
  if their soil is wet; rain waters every bed for free.
- **Shop** — click a seed card to buy one more seed (Shift-click buys three).

## The seasons

A season lasts 7 days: Spring → Summer → Autumn → Winter, then a new year.
Every crop has a favourite season — in-season crops grow twice as fast and
sell for +50%. Tomatoes love summer, strawberries love spring, pumpkins love
autumn, frostberries love winter, and carrots are happy anywhere. The choice
that matters: plant for the season you are in, or gamble on the next one.

Weeds sprout overnight in empty beds and steal the plot until pulled; a
rainy day soaks every bed for free, so a rainy forecast changes what you
water. Coins come only from selling harvests, and seeds cost coins — the
economy is a loop: plant → water → wait → pick → sell → buy more seeds.

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/ to /output
                   and writes dossier.json with vendor/makefun-game.ts
game/
  index.html       the page (canvas + module script, nothing else)
  src/
    config.js      crops, seasons, tuning numbers
    state.js       the shape of a game + fresh-state helpers
    crops.js       planting, watering, growing, harvesting, End Day
    render.js      all canvas drawing (beds, plants, gardener, HUD)
    input.js       mouse + keyboard -> game actions
    audio.js       synthesised WebAudio sounds (no audio files)
    shots.js       deterministic demo states for the screenshots
screenshots/      3–4 real renders of the game's own code
vendor/
  makefun-game.ts  the kit's dossier library, unchanged
```

All art is drawn in code on a canvas and all sounds are synthesised — the
game ships no image, audio or font files and makes no network requests.
