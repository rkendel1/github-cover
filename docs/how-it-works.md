# How this page works

[← Profile](../README.md)

## The proofs

Each proof is a test in a public repository, at a fixed commit. A proof has to do two things: pass as written, and fail when one line is broken on purpose. The second part shows that the test notices when that line is wrong. Each page says what its test was shown with, and claims nothing beyond that.

The numbers on the page come from the last run that did both, and each proof page gives its date and a link to the log. All seven run again every Monday.

## When you run one

1. The button opens an issue with the title filled in. The title is the only thing that is read, and it can only name one of the seven.
2. GitHub downloads the code, runs the test, breaks the line, and runs the test again. That job has no write access and no secrets.
3. The result is posted on your issue.

Each proof can run about once an hour. One person can start 3 runs a day, and everyone together 30. The same commands are on every proof page, with the tools that they need.

## The linked pages

Interrogate, Lab and Journey run in your browser, with no tracking and no cookies. What you type stays in the tab. The optional language model is downloaded from Hugging Face when you ask for it, and runs on your own device. The profile links to these pages once they have an address.

## Where things are

| Folder | What it holds |
| --- | --- |
| `proofs/proofs.json` | The words of the seven proofs |
| `exhibits/exhibits.json` | For each proof: repository, commit, commands, and the line that gets broken |
| `record/runs.json` | The results |
| `knowledge/` | What the interrogation answers from |
| `site/` | The linked pages |
| `profile/` | The code that draws this page |

`README.md`, `assets/` and the pages in `proofs/` are written by `node profile/build.mjs`.
