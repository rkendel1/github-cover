[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-still-the-same-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-still-the-same-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-still-the-same-dark-wide.svg"><img src="../assets/page-still-the-same-light-wide.svg" width="100%" align="top" alt="If every part has been replaced, is it still the same software? In one project, one changed byte makes it another application. In another, it opens the same data."></picture></h1>

Servers are replaced. So are databases, addresses, companies and versions. One day nothing of the original is left, and people still call it by its name. Something carries the identity, and it is not the parts. If nobody decides what it is, every replacement is a new beginning for the people who use it.

> **The principle.** A name, a history and the data belong to the software, and not to the place where it runs today.

## What was tried

- **Make the bytes the identity.** The same file has the same fingerprint, wherever it is. ([The experiment](../evidence/identity.md))
- **Give the work a name with no address in it.** ([collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/001-identity-independent-of-hosting.md#L9-L19))
- **Replace the machine underneath.** ([compute](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/crates/compute-environment/tests/computers.rs#L3476-L3634))
- **Build one set of source files for two different hosts,** and stop if anybody makes a copy. ([collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/scripts/build-artifact.mjs#L29-L47))
- **Name what is needed, and never who provides it.** ([The experiment](../evidence/parts.md))

## What failed, or changed the answer

**Two projects, two answers.** In September, the identity of an application was [a fingerprint of its bytes and its manifest](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-manifest/src/lib.rs#L677-L697). That makes it safe to copy: nobody can change it unnoticed. It also means that a corrected spelling mistake is a different application, which by default [looks for its data in another folder](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-runtime/src/lib.rs#L912-L920).

In December, another project gave [three things three names](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/019-one-product-two-hosts.md#L75-L83): the package, the installation, and the work inside it. There, a new version with different bytes [opens the same data](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/evidence/artifact/journal.json#L771-L816), and the old version opens it again afterwards.

Neither project says that the one led to the other. Side by side, they show what a fingerprint is good for. It proves that nobody has changed a file. It does not say whether it is still the same thing to the people who use it.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** A file is moved to another folder, or swapped for another one. Two projects notice the second, and only the second. [The experiment](../evidence/identity.md)<br><sub>Does not show: another kind of machine.</sub>
- **Tested.** A workspace gets a new address and keeps its name. The old address leads to the new one. [collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/tests/e2e/http.e2e.mjs#L273-L295), [recorded](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/evidence/http/domain-change.json#L1-L24)<br><sub>Does not show: a real domain. In the test it is a setting.</sub>
- **Tested.** A new version opens the old data. A version that does not fit is refused before it starts, and nothing is changed. [collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/tests/e2e/artifact.e2e.mjs#L469-L494), [recorded](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/evidence/artifact/journal.json#L771-L816)<br><sub>Does not show: data that has to change its shape. The version that was accepted did not need that.</sub>
- **Tested.** The computer under an environment is replaced. Name, owner, settings and files stay. [compute](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/crates/compute-environment/tests/computers.rs#L3476-L3634)<br><sub>Does not show: another provider. Both computers come from the same test target.</sub>
- **Implemented.** The same source files are built for two hosts. [collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/scripts/build-artifact.mjs#L29-L47)<br><sub>Does not show: the same product on both. [Presence, files, mentions, calls, integrations and AI](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/scripts/build-artifact.mjs#L31-L32) are left out of the second, and [so is sign-up](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/019-one-product-two-hosts.md#L90-L97).</sub>

**Public reproduction.** Written for these pages. It is not the original, and proves nothing about it.

- **Tested.** Another store, another payment service: the application does not know their names, and goes on. [The experiment](../evidence/parts.md)<br><sub>Does not show: that old records move along. They stay in the old store.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** In AppBoundry, applications built by four independent toolchains run through one contract, so the runtime does not need to know what made them. In AppPort experiments, single operations inside two public COBOL sample programs were replaced by new services in other languages, and the programs that called them were not changed. To be accepted, a replacement had to behave like the original, including its oddities. One of the originals stores a balance below zero as a positive number. The new one had to do that too.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- Should a replacement repeat the mistakes of the original?
- What happens when the data itself has to change its shape.
- If two copies have the same name, which one is meant? [That became a question of its own.](../questions/which-copy.md)
- **Aspiration.** Replacing a whole framework under a product while people use it. Nothing public here shows that.

## Where it meets the others

🟢 **Capability over coupling.** Shared work gets a new address and keeps its name.<br>→ [How much complexity can go before capability goes with it?](how-much-can-go.md) The same orders went through on two foundations.

🟠 **Reality before representation.** A fingerprint is not the product.<br>→ [What is the last moment you can still say no?](still-say-no.md) An old yes is not a permission.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=If%20every%20part%20has%20been%20replaced%2C%20is%20it%20still%20the%20same%20software%3F)** · [All five lines](../README.md#where-the-questions-meet)
