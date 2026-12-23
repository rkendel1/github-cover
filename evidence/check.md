[← All the questions](../README.md)

# How to check any of this

## What you can see without an account

| | Without an account | Signed in |
| --- | --- | --- |
| Code, tests, commits, who changed a line and when | ✓ | ✓ |
| [Every formula](../record/cells.csv), with search | ✓ | ✓ |
| [A run](https://github.com/rkendel1/github-cover/actions/runs/51440465321): which parts passed, and what the tests said | ✓ | ✓ |
| The full log of a run | | ✓ |
| Open an issue, or start a run through one | | ✓ |
| Change a line and run the tests | | ✓, in your own fork |

## Change a line yourself

[`bench/`](../bench) holds exact copies of seven of the files that these experiments are about.

1. [Fork this repository](https://github.com/rkendel1/github-cover/fork).
2. Open **Actions** in your fork, and turn workflows on.
3. Open a file in `bench/`, for example `calc.ts`. Click the pencil, change one line, and commit.
4. The workflow **Bench** puts your file into a fresh copy of the repository that it came from, and runs the tests named in [experiments.json](../experiments/experiments.json).

Red means that the tests noticed, or that it could not be built. The summary says which. Green means that your line got past them. If it is wrong and it got past, [say so](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml): this page is made for that.

It runs in your account, and nothing in this repository can be changed that way.

## Start a run here

Open an issue with the title `Run experiment 2`, or use [this form](https://github.com/rkendel1/github-cover/issues/new?template=run.yml). GitHub runs the experiment and posts the result in the issue. Of what you write, only the number in the title is used. There are limits: about one run an hour for each experiment, three requests a day for each person, and 30 for everyone.

| | Question | Needs | About |
| --- | --- | --- | --- |
| 1 | Can software move without losing its identity? | Node 22, Rust and Go | [portability](https://github.com/rkendel1/portability/tree/602cd139354dda877b76a15327089ff84902bdb0) |
| 2 | Would anyone notice one wrong cent? | Node 26 | [xls-intel](https://github.com/rkendel1/xls-intel/tree/caf82003154f7440d1b309be9747ac960f175348) |
| 3 | Can an application change its AI provider without restarting? | Node 26 | [resolver](https://github.com/rkendel1/resolver/tree/775d44cd186d048348262b0fee46a80eb54c5fd9) |
| 4 | It said “saved”. Was it? | Node 26 | [bx](https://github.com/rkendel1/bx/tree/852ff5a1e7245cac0b1d73322971e348da2362d0) |
| 5 | Do you have to trust whoever hands you the file? | Node 22 | [distribution-protocol](https://github.com/rkendel1/distribution-protocol/tree/19d57958854194eb727a89d5f3ffb0a143b60054) |
| 6 | Can a made-up quotation pass as evidence? | Python 3 | [boundry-review](https://github.com/rkendel1/boundry-review/tree/69da2d85f96199808243d30b8bfef9fcd3d7465d) |
| 7 | 51% of what? | Node 22 | [browser-agent-runtime](https://github.com/rkendel1/browser-agent-runtime/tree/772198c85eac1a1b4c5b8067607ab0e770ea3473) |
| 8 | What still works when you take something away? | Node 22 | [invoices](../reproductions/invoices) |
| 9 | What is still there after the process was killed? | Node 24, on Linux or macOS | [standard](../reproductions/standard) |
| 10 | Can a permission be taken back while the work is going on? | Node 24, on Linux or macOS | [standard](../reproductions/standard) |

## Run it on your own machine

```bash
git clone https://github.com/rkendel1/github-cover && cd github-cover && node experiments/run.mjs 2 result.json
```

It fetches the original repository at a fixed commit, runs its tests, and then runs them again for each changed line. The lines are in [experiments.json](../experiments/experiments.json).

## What the words mean

| Word | Here it means |
| --- | --- |
| **Implemented** | The code is there. Nothing is said about whether it works |
| **Tested** | A test runs it. The test names what it covers |
| **Observed** | It ran, and somebody wrote down what came out. The date is with the record |
| **Independently reproduced** | Somebody who has nothing to do with it got the same result |
| **Not established** | Nothing here shows it |
| **Aspiration** | It is wanted. It is not there |

On the pages of the questions, **Tested** means that a test for it is in the repository that is linked, at the commit that is linked. For these pages, those tests were read and not run. The experiments in the table above were run.

The test results come from [the record](../record). A workflow repeats the experiments [every week](https://github.com/rkendel1/github-cover/actions/workflows/record.yml) and updates them. The other recordings were made once, in December 2026.
