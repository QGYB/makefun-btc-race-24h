# makefun-btc-race-24h

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/QGYB/makefun-btc-race-24h/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/QGYB/makefun-btc-race-24h/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

QGYB's bot looks for a cbBTC recovery after a sufficiently wide trading range over the last 90 observed minute-to-minute intervals. It enters on a rising close 30 to 45 basis points above the rolling low and sizes the position against available cash and pool depth. It exits at a 90-basis-point gain over fee-inclusive cost or on an 80-basis-point loss or trailing stop.

## Run it

Use Node.js 22 with the make.fun bars replay harness. The bot reads protocol messages from stdin and writes replies to stdout.

```sh
node main.ts
```
