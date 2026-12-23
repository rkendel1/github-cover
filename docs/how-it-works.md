# How this is made

[← Profile](../README.md)

There are two things in this repository: a short profile page, and a site that it leads to. The site is static. It has no server, no database and no outside service, except Hugging Face for a visitor who loads the optional model. Everything that happens on it happens in the visitor's browser.

## What runs in an experiment

| Experiment | What runs in the page | Kind |
| --- | --- | --- |
| Change one line of arithmetic | The calculation engine of `xls-intel`, and its 19 tests | Original |
| Change one byte of a program | An application built by `portability`, and its original identity code. The host is small and written for the site | Original and reproduction |
| Corrupt a file on its way | The download code of `distribution-protocol`, and 8 tests of its file | Original |
| Lie about having saved it | The approval rules of `bx`, on a stand-in for the platform below them, and 3 tests | Original |
| Quote something that is not there | A rewrite in JavaScript of a check that `boundry-review` has in Python | Reproduction |
| Give a model a badly placed question | The decision code of `browser-agent-runtime`, and 5 tests. No model runs | Original |
| Switch the provider under a running client | The client of `resolver`. The server is a stand-in | Original |
| Forget one way out | A page that asks for six things. It repeats the shape of a test in `agent-search` | Reproduction |

The original files are exact copies at fixed commits, in [`originals/`](../originals/README.md). In five of the experiments, one line has a gap. The page fills it with the original text, with the fault that GitHub tests, or with what the visitor writes. That text runs in a background worker in the visitor's own browser. It is not in the address and it is not sent anywhere.

The invoice application on the architecture page is [one readable file](../site/run/invoices.js). It runs on the published packages of AppPort and FeltDB and on the resolver's client. The payment services, the resolver's server and the host are stand-ins, and the page says so. Node's file system, hash function and test runner have [stand-ins](../site/stand-ins/) too.

## Where the results come from

Each of the seven exhibits is a test in a public repository, at a fixed commit. GitHub runs it as written, breaks one line, and runs it again. The numbers on the site and on the proof pages come from the last run that did both, in [`record/runs.json`](../record/runs.json). Once this is on the main branch, all seven run again every Monday.

What runs in a page is a second look at the same code. It never replaces the recorded result.

## When a visitor runs one on GitHub

1. The link opens an issue with the title filled in. The title is the only thing that is read, and it can only name one of the seven.
2. GitHub downloads the code, runs the test, breaks the line, and runs the test again. That job has no write access and no secrets.
3. The result is posted on the issue.

Each exhibit can run about once an hour. One person can start 3 runs a day, and everyone together 30.

## Where things are

| Folder | What it holds |
| --- | --- |
| `site/pages/` | The pages, as HTML with gaps for data |
| `site/*.json` | The words of the experiments, the parts of the application, the decision, and the private work |
| `site/js/` | What runs in the page |
| `site/run/`, `site/stand-ins/` | What runs in the background worker, and what stands in for a file system or a server |
| `originals/` | Copies of public source files |
| `proofs/`, `exhibits/`, `record/` | The seven exhibits: words, commands and results |
| `knowledge/` | What the Ask page answers from |
| `build/` | The build, the link check and a small server |
| `profile/` | The code that draws the profile page |

`README.md`, `assets/` and the pages in `proofs/` are written by `node profile/build.mjs`.

More: [decisions](decisions.md), [what is done and what is open](status.md), [how to publish it](publish.md).
