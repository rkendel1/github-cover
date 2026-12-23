<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-6-narrow.svg"><img src="../assets/proof-6.svg" width="100%" alt="boundry-review: A quotation that is not in the cited file is thrown out. With no other evidence, the judgment is marked unverified. As written: Invented or misplaced quotations are thrown out. 195 tests pass. One line broken: Invented or misplaced quotations were accepted as evidence. 4 tests caught it. Shown with: Test judgments that cite missing text, a missing file, missing lines, or text that is elsewhere in the file."></picture>

`boundry-review` takes judgments about a codebase, each with the place in the code that supports it. When a judgment quotes code, the engine opens the file and looks for the quotation, near the cited lines if any are given. If it is not there, that evidence is thrown out. Quotations under 12 characters are not checked.

## Watch it fail

This is the line that gets broken. Accept a quotation without finding it in the file.

```diff
- if ne not in _norm(region):
+ if False:
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | Invented or misplaced quotations are thrown out | 195 pass |
| **With that line broken** | Invented or misplaced quotations were accepted as evidence | 4 fail |

Caught by:

- `test_fabricated_evidence_is_discarded`
- `test_excerpt_must_be_at_cited_lines`
- `test_ambiguous_evidence_that_supports_nothing_stays_unverified`
- `test_agreement_separates_good_and_overclaiming_assessors`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** test judgments that cite missing text, a missing file, missing lines, or text that is elsewhere in the file.

Part of a larger idea: *Evidence matters more than architecture diagrams*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%206)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

A quotation has to be in the file it cites, near the lines it cites.

```python
region = text if a is None else "\n".join(lines[max(0, a - 1 - LINE_TOLERANCE): b + LINE_TOLERANCE])
if ne not in _norm(region):
    where = "file" if a is None else f"cited lines {a}-{b}"
    return None, f"excerpt not found in '{path}' ({where})"
provenance = "confirmed"
```

[src/boundry_review/assessment.py, lines 113–117](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/src/boundry_review/assessment.py#L113-L117)

</details>

<details>
<summary><b>The test</b></summary>

<br>

Three made-up citations are submitted. None may count.

```python
def test_fabricated_evidence_is_discarded(lib, repo, write_assessment):
    t = repo(GOOD_REPO)
    a = write_assessment([
        {"criterion": "AR-01", "status": "implemented", "confidence": "high", "summary": "x",
         "evidence": [{"kind": "source", "locator": "src/app.py", "excerpt": "class StateStore:"}]},
        {"criterion": "AR-02", "status": "implemented", "confidence": "high", "summary": "x",
         "evidence": [{"kind": "source", "locator": "src/missing.py:1"}]},
        {"criterion": "AR-03", "status": "implemented", "confidence": "high", "summary": "x",
         "evidence": [{"kind": "source", "locator": "src/app.py:400-410"}]},
    ])
    r = run(lib, t, ["architecture"], [a])
    for cid, why in [("AR-01", "excerpt not found"), ("AR-02", "not a file"), ("AR-03", "outside")]:
        o = outcome(r, f"architecture/{cid}")
        assert o["status"] == "unverified", cid
        assert any(why in n for n in o["notes"]), (cid, o["notes"])
```

[tests/test_engine.py, lines 104–118](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/tests/test_engine.py#L104-L118)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Python 3.

```sh
git clone https://github.com/rkendel1/boundry-review && cd boundry-review
git checkout 69da2d85f961
python3 -m venv .venv
.venv/bin/pip install -q -e . pytest
.venv/bin/python -m pytest -q
```

</details>

**[Next: A decision is flagged when its options got less than half of the model's next-token probability.](browser-agent-runtime.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20boundry-review%3A%20)
