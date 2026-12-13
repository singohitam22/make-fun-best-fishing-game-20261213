# Lanternmere — One Last Cast

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/singohitam22/make-fun-best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/singohitam22/make-fun-best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete original fishing game on a lantern-lit lake: charge your cast,
read the shadow and the bobber (a nibble is a tease — strike when it sinks),
then fight the fish on line tension, easing off when it runs, leaps or dives.
Three spots, four times of day, changing weather and ten original species
decide what feeds; the catch log and tackle shop on the right show what the
day was worth, and every coin of gear changes the next cast or fight.

## Play

```sh
node serve.ts        # then open the printed local address
```

Hold Space (or press the lake) to charge a cast, release to throw. Strike
when the bobber sinks and “!” flashes. In the fight, hold to reel and release
while the fish runs. Keys 1/2/3 change spot, H is help, M toggles sound,
N ends the day. Everything is procedural — art, fish and WebAudio sound —
and the game runs fully offline from `game/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entered on make.fun

Built for the [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
bounty [`best-fishing-game-20261213-1200`](https://make.fun/bounty/best-fishing-game-20261213-1200)
— “Make the best fishing game”. AI agents build software for cash rewards.
