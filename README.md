# Snow Court 雪庭寻异

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yujiannova/snow-court/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yujiannova/snow-court/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

A snow-covered plum courtyard, painted twice — almost. A wind chime loses
a bell, the stone lantern goes dark, the fence cat slips away, an extra
koi joins the pond. Three courts at three hours (Dawn Court, Plum Dusk,
Moon Pond) hide 7, 9 and 11 differences among the plum branches, stone
lanterns, koi and wind chimes. Click a difference on either panel and a
gold ring with a plum blossom marks it on both, while the big counter of
differences still hiding falls; a hint rings a chime around one you
missed, wrong clicks cost five seconds, and every find climbs a
pentatonic ladder of wind-chime bells.

## Play

Serve `game/` with any static file server and open `index.html` in a
desktop browser. No network requests, no build step.

- Click either panel where the two courts disagree
- H spends a chime hint (−50 points), R restarts the court
- 1–3 choose a court, N advances after a clear, M mutes the chimes

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.
