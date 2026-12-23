[← All the questions](../README.md)

# What is still there after the process was killed?

<sub>Evidence for: [If it dies halfway, what may the next one assume?](../questions/dies-halfway.md)</sub>

A program moves coins from one jar to the other, one at a time. After each move it says how many have moved. Somebody kills it in the middle, without a warning. What may the next one believe?

The two jars together always hold a million coins. A move changes both of them, or neither. And the program speaks only after the store has said yes. That takes one line:

```js
await keep(COINS - moved, moved);
say(moved);
```
<sub>From [jars.mjs](../reproductions/standard/jars.mjs#L18). The store is the published FeltDB package, and writes to a folder.</sub>

[The test](../reproductions/standard/crash.test.mjs#L24) starts it, waits until it has moved some coins, and kills it with `SIGKILL`, which no program can answer. Then another one starts in the same folder. Four stores, five kills each.

- Every move that was reported is still there.
- At most one more is there: it was finished, and there was no time left to say so.
- No coin is missing, and there is none too many.
- The work goes on where it stopped.

## Get it wrong

| Instead of the real line | The tests |
| --- | --- |
| Report the move before the store has confirmed it.<br><code>void keep(COINS - moved, moved).catch(() =&gt; {});</code> | Caught by 4. Then the program says things that are not true: [every move that was reported is still there after the process was killed](../reproductions/standard/crash.test.mjs#L24). |
| Move the coin in two steps: out of one jar, and then into the other.<br><code>await jars.insert({ coins: COINS - moved }, 'left'); await jars.insert({ coins: moved }, 'right');</code> | Caught by 1. Then the kill finds the gap between the two: [no coin is lost and none is made, even when the kill comes in the middle of a move](../reproductions/standard/crash.test.mjs#L26). |
| Keep both jars in memory.<br><code>memory: true</code> | Caught by 4. Everything is gone. |

The tests notice all of them. So far, no wrong line has got past. The folder is small enough to look for one: change a line, and run `npm test`.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | A public reproduction, in [two files](../reproductions/standard). It was written for this page and runs on the published package |
| **Tested** | 4 tests, with 20 kills |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321), on one Linux computer |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself). `npm ci && npm test` in [the folder](../reproductions/standard) is enough |
| **Not established** | A power cut, a full disk or a lost machine. When a process is killed, the operating system lives on and can still finish writing. A kill while the store tidies its files: here it always comes within the first few moves. That FeltDB’s server behaves in the same way: this is the version inside one process |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20is%20still%20there%20after%20the%20process%20was%20killed%3F) · Next: [Can a permission be taken back while the work is going on?](revoke.md)
