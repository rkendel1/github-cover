# Decisions

[← How this is made](how-it-works.md)

Made on 23 December 2026, while the profile became a site.

**A static site, with no framework.** The pages are HTML files that a script fills with data. The content does not change while somebody reads it, and the experiments need a worker and not a user interface library. The build uses esbuild to pack the original code.

**Run the original code where a browser can.** Drawing a result would have been easier. It would also have been a picture of a claim. So six of the eight experiments start from original files, and the other two are labelled as reproductions. The cost is a folder with 106 copied files. A test compares each with its Git hash, and another command compares them with GitHub.

**One line with a gap.** Five of the six experiments with original code offer the exact line that GitHub breaks. The sixth has a switch for the same check. That connects the page to the recorded result. A check in the build fails if the two are not the same line.

**Visitors may write code, and only for themselves.** The text runs in a worker in their own browser, under a policy that blocks every address except the site and the source of the optional model. It is never read from the address, so a link cannot carry it. On GitHub visitors still can only choose a number from one to seven.

**Questions first, repositories second.** The four areas are questions that somebody could have without knowing any of the repositories. The repositories appear as evidence inside them.

**Four classes of evidence.** Public implementation, public reproduction, redacted evidence and private implementation. They have a mark and a name wherever a claim is made. They are not a ranking of quality.

**A real decision with a public record.** Several decisions would have been more dramatic. The choice of a browser in `agent-search` has a dated record, a test that decided it, and an alternative that was measured. Nothing had to be reconstructed except the labels, and the page says so.

**An argument that is calculated.** The decision page has rules that connect statements to outcomes. Taking a statement away recalculates the result. No text on that page is generated.

**One appearance.** Dark green and ivory alternate within the same page, so a second theme would have undone the design. Contrast is tested on both.

**Two families of type, and one for code.** Archivo changes its width: narrow for questions and results, wide for names of areas. Source Serif is for reading. Martian Mono is for code.

**The model stays optional.** The Ask page finds sources with ordinary code. A small model can be loaded after that, and what it writes is marked as unverified.

**No experiment starts by itself before it is needed.** Code for an experiment loads when it comes near the screen.
