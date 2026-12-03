# Circle Rotation Explorer

A small research tool for studying **return words** in symbolic codings of rotations on the circle. I wrote the original simulator to explore how these words are formed. Generating examples made a pattern visible and helped me formulate a conjecture I could work on analytically. This repository is a reproducible sample of that workflow.

## Reproduce an experiment

With Node.js 20 or newer (no dependencies):

~~~sh
node cli.mjs 0.4772255750516612 0.021 0.205 500
node --test
~~~

The command uses the decimal approximation of α = √30 − 5 and the interval [0.021, 0.205). Starting at 0, the simulator collects 500 complete return words, with the last return at orbit index 2718.

| Return time | Count |
| --- | ---: |
| 2 | 377 |
| 15 | 70 |
| 17 | 53 |

Use `--words` before the numeric arguments to see each word and its start and end indices. For example, `node cli.mjs --words 0.4772255750516612 0.021 0.205 5`.

## What the code measures

At each step, compute x(n) = (nα) mod 1. Encode points below the interval as `a`, points inside it as `0`, and points at or above the upper endpoint as `B`. A return word here is the string **between** two consecutive visits to the interval, excluding both visits. Consecutive visits give the empty word. A word of length L corresponds to return time L+1. The prefix before the first visit and any unfinished suffix do not count.

The simulator uses floating-point arithmetic. Close to an interval boundary, finite precision can affect the symbolic coding. For the demo, a separate integer-arithmetic test encloses √30 − 5 and checks that every sampled point stays on the same side of each boundary throughout the finite run. The test compares all 500 words, not just their histogram. This is a check of the demo, not a proof for arbitrary parameters or an infinite orbit.

## Files

- `circle_rotation.mjs`: deterministic simulator and return records
- `cli.mjs`: validated CLI, summaries, and step-limit reporting
- `test/circle_rotation.test.mjs`: analytic boundary cases and independent demo check
