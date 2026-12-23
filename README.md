<!-- Written by profile/build.mjs from proofs/, exhibits/ and record/. Edit those, not this file. -->
> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="assets/open-narrow.svg"><img src="assets/open.svg" width="100%" alt="Software was never the destination. Making capability accessible is. Cross-examine me. Seven demonstrations. Run each test, then watch it fail on purpose."></picture>

I'm Randy Kendel. I founded [Boundry](https://boundry.company), and I build systems that turn intent into working software.

Below are seven demonstrations, one for each repository. **Each one says what its test shows, and you can run that test from this page.** GitHub runs it, breaks one line of the code on purpose, and runs it again, so you can see whether the test notices.

<a href="proofs/portability.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-1-narrow.svg"><img src="assets/proof-1.svg" width="100%" alt="portability: A compiled application runs from another folder with the same identity, and an altered copy is refused. As written: The copy runs, and an altered file is refused. 26 tests pass. One line broken: The altered file was loaded instead of refused. 2 tests caught it. Shown with: Two small examples, in Rust and Go, on one Linux machine. The original folder stayed on disk."></picture></a>

**[See how it works](proofs/portability.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%201) · [Repository](https://github.com/rkendel1/portability)

<br>

<a href="proofs/xls-intel.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-2-narrow.svg"><img src="assets/proof-2.svg" width="100%" alt="xls-intel: All 106 formulas that can be checked in a sample workbook match its saved values. As written: 106 of 106 formulas match. 19 tests pass. One line broken: With a cent added to every +, 13 of the 106 no longer match. 4 tests caught it. Shown with: One sample workbook with 120 formulas. 14 depend on today's date and are left out. Each formula starts from the saved values of the cells it reads."></picture></a>

**[See how it works](proofs/xls-intel.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%202) · [Repository](https://github.com/rkendel1/xls-intel)

<br>

<a href="proofs/resolver.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-3-narrow.svg"><img src="assets/proof-3.svg" width="100%" alt="resolver: A running client gets another AI provider, model and key without a restart. As written: The running client gets the new provider, model and key. 5 tests pass. One line broken: The client kept its first answer. 3 tests caught it. Shown with: A resolver server and a client in one test process, with made-up keys. No AI provider is called."></picture></a>

**[See how it works](proofs/resolver.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%203) · [Repository](https://github.com/rkendel1/resolver)

<br>

<a href="proofs/bx.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-4-narrow.svg"><img src="assets/proof-4.svg" width="100%" alt="bx: A change waits for approval and cannot start twice. Its operation counts as checked only after a reported read-back. As written: “Saved” alone does not count as checked. 21 tests pass. One line broken: An operation counted as checked, although no read-back was reported. 1 test caught it. Shown with: The approval rules on their own. The test supplies the application's answers and the read-back result."></picture></a>

**[See how it works](proofs/bx.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%204) · [Repository](https://github.com/rkendel1/bx)

<br>

<a href="proofs/distribution-protocol.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-5-narrow.svg"><img src="assets/proof-5.svg" width="100%" alt="distribution-protocol: Two separate registries name the same file for a signed release, and corrupted bytes are refused. As written: Corrupted bytes are refused, and not cached. 330 tests pass. One line broken: Corrupted bytes were accepted. 2 tests caught it. Shown with: Two in-memory registries on one machine, reached over HTTP, each holding one release. The test supplies the corrupted bytes itself."></picture></a>

**[See how it works](proofs/distribution-protocol.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%205) · [Repository](https://github.com/rkendel1/distribution-protocol)

<br>

<a href="proofs/boundry-review.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-6-narrow.svg"><img src="assets/proof-6.svg" width="100%" alt="boundry-review: A quotation that is not in the cited file is thrown out. With no other evidence, the judgment is marked unverified. As written: Invented or misplaced quotations are thrown out. 195 tests pass. One line broken: Invented or misplaced quotations were accepted as evidence. 4 tests caught it. Shown with: Test judgments that cite missing text, a missing file, missing lines, or text that is elsewhere in the file."></picture></a>

**[See how it works](proofs/boundry-review.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%206) · [Repository](https://github.com/rkendel1/boundry-review)

<br>

<a href="proofs/browser-agent-runtime.md"><picture><source media="(max-width: 700px)" srcset="assets/proof-7-narrow.svg"><img src="assets/proof-7.svg" width="100%" alt="browser-agent-runtime: A decision is flagged when its options got less than half of the model's next-token probability. As written: With 18% on the options, the flag is on. 78 tests pass. One line broken: With the threshold at zero, 18% no longer counts as low. 1 test caught it. Shown with: Two sets of fixed probabilities, with 18% and 98% on the options. No model is run."></picture></a>

**[See how it works](proofs/browser-agent-runtime.md)** · [Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%207) · [Repository](https://github.com/rkendel1/browser-agent-runtime)

<br>



[More work](docs/work.md) · [Boundry](https://boundry.company) · [Career](https://www.randykendel.com) · [How this page works](docs/how-it-works.md)
