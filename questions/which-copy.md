[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-which-copy-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-which-copy-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-which-copy-dark-wide.svg"><img src="../assets/page-which-copy-light-wide.svg" width="100%" align="top" alt="When you leave with your work, which copy is the real one? Both installations call it by the same name. The rest is not settled."></picture></h1>

A service that you cannot leave owns your work, whatever the contract says. So the work has to be able to go. But then it exists twice, under the same name, and both copies are right about the past.

> **The principle.** What belongs to a customer can be taken along, and still makes sense somewhere else.

## What was tried

- **Move a shared workspace** to an installation that has never heard of the first one. ([collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/tests/e2e/http.e2e.mjs#L297-L325))
- **Make a backup that ordinary tools can open,** and let one of them be the judge. ([color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/scripts/e2e-backup.mts#L133-L150))
- **Delete it, and do not take the application’s word for it.** The test opens the database files and searches them for the words that it had planted. ([cold](https://github.com/rkendel1/cold/blob/a22014e3ea9643138da51e07a8c83fea9444ae3a/test/data-portability.test.js#L195-L223))

## What failed, or changed the answer

**It could run on one runtime. Now it can run on two.** A shared workspace was built so that it could move. Its own records said that one runtime was closed to it: AppBoundry, Boundry’s own runtime, [“is not a supported target yet”](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/006-hosting-storage-domain-replaceable.md#L24-L26).

Later it was [built for both](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/019-one-product-two-hosts.md#L23-L54) from the same source files. It cost something. [Live presence, cursors and sign-up](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/019-one-product-two-hosts.md#L90-L97) exist on only one of the two, and so do [files, mentions, calls and AI](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/scripts/build-artifact.mjs#L31-L32).

What lets a workspace go from one installation to another is an earlier decision, about names. [The name of a workspace contains no address](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/001-identity-independent-of-hosting.md#L9-L19). The address is worked out from the name, and not the other way round. And the same decision opened the question on this page.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** A workspace is taken from one installation to another, which has other accounts and another address. The workspace and the note in it keep their names, and the first installation goes on. [collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/tests/e2e/http.e2e.mjs#L297-L325)<br><sub>Does not show: two machines, or two owners. [Who had access does not come along](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/DEPLOYMENT.md#L124-L126).</sub>
- **Tested.** Restored from a backup into an empty folder, it holds the same records and history. Old sign-ins are refused. [collab-space](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/tests/e2e/artifact.e2e.mjs#L389-L409)<br><sub>Does not show: every record. The test compares a chosen part. It needs AppBoundry, whose source is private.</sub>
- **Tested.** A standard ZIP tool finds [no fault in a backup](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/scripts/e2e-backup.mts#L133-L150), and gets [the same bytes](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/tests/backup-format.test.ts#L54-L61) out of a file from the same writer. (color-by-number)<br><sub>Does not show: another application that reads it.</sub>
- **Tested.** Restoring overwrites nothing, unless somebody confirms it. What has changed since comes back as a second copy. [color-by-number](https://github.com/rkendel1/color-by-number/blob/7603ae1a9585c512a14c161c6ce4362348866e9c/tests/backup-restore.test.ts#L127-L146)<br><sub>Does not show: which of the two to keep. That is up to the person.</sub>
- **Tested.** After “erase”, the deleted words are no longer in the files on the disk. [cold](https://github.com/rkendel1/cold/blob/a22014e3ea9643138da51e07a8c83fea9444ae3a/test/data-portability.test.js#L195-L223)<br><sub>Does not show: [browsers, older copies and backups](https://github.com/rkendel1/cold/blob/a22014e3ea9643138da51e07a8c83fea9444ae3a/docs/data-portability.md#L79-L88).</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** A FeltKit backup holds one application’s records, history and unfinished work as readable lines with a checksum. Restoring refuses to overwrite anything, and sign-in sessions are left out on purpose.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- Which copy decides after a move, and who says so? [The project names this as open.](https://github.com/rkendel1/collab-space/blob/81ce34cd8b52483ce5a3b989a1932e26850341a7/docs/adr/001-identity-independent-of-hosting.md#L25-L26)
- Nothing shows that a customer has ever left with their data.
- The workspace runs without Boundry’s services. It still needs Boundry’s packages.
- **Aspiration.** To leave with everything, including the permission to act. A copied permission would only be [an old yes](../questions/still-say-no.md).

## Where it meets the others

🟢 **Capability over coupling.** The work can be taken along. Who had access to it stays behind.<br>→ [What is left when you take the model away?](without-the-model.md) A running program follows a name to its next model.

🟠 **Reality before representation.** The same name is not the same copy.<br>→ [What counts as done when it is a parcel, or a phone call?](beyond-the-screen.md) The manual is not the world.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=When%20you%20leave%20with%20your%20work%2C%20which%20copy%20is%20the%20real%20one%3F)** · [All five lines](../README.md#where-the-questions-meet)
