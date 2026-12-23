// Where the questions meet. A line joins questions that came across the same thing in different projects. Each stop says what was
// found there, in a few words. The page of the question has the evidence, and what it does not show. The words in [brackets] are
// the link to it on the profile.
// The colors are GitHub's own. Next to each other they stay apart for people who see red and green alike, in light and in dark.
export const bare = (says) => says.replace(/[[\]]/g, '');
export const LINES = [
  { name: 'Capability over coupling', mark: '🟢', light: '#1a7f37', dark: '#2ea043', stops: {
    'without-the-model': 'A running program follows a [name] to its next model.',
    'still-the-same': 'Shared work gets a new [address] and keeps its name.',
    'how-much-can-go': 'The same orders went through on [two foundations].',
    'which-copy': 'The work can be [taken along]. Who had access to it stays behind.' } },
  { name: 'Products outlive models', mark: '🔵', light: '#0969da', dark: '#4493f8', stops: {
    'without-the-model': 'With the [model switched off], the task for tomorrow is still made.',
    'a-better-runtime': 'In [about 260 runs], nothing built around a weak model was shown to make it finish more.',
    'what-stays-fixed': 'A [plain rule] beat a model at its own job. In another trial, the rules lost.' } },
  { name: 'Reality before representation', mark: '🟠', light: '#bc4c00', dark: '#db6d28', stops: {
    'who-looks': 'An [answer] is not a change.',
    'still-the-same': 'A [fingerprint] is not the product.',
    'still-say-no': 'An old [yes] is not a permission.',
    'a-better-runtime': 'A passed [test] is not a finished job.',
    'dies-halfway': 'A [note] is not the deed.',
    'which-copy': 'The same [name] is not the same copy.',
    'beyond-the-screen': 'The [manual] is not the world.' } },
  { name: 'Unknown is an answer', mark: '🟣', light: '#8250df', dark: '#ab7df8', stops: {
    'who-looks': 'A [lost reply] is written down as “unknown”.',
    'still-say-no': 'Not having heard the news has a [time limit].',
    'what-stays-fixed': 'A [supplier] that is not in the document leaves the field empty.',
    'dies-halfway': 'Four of eleven [crashes] end as “uncertain”.',
    'before-it-helps': 'A [calculation] that cannot be carried over becomes a question.',
    'beyond-the-screen': '[Half a coastline] is reported, and not completed.' } },
  { name: 'Less to understand', mark: '🟡', light: '#9a6700', dark: '#bb8009', stops: {
    'what-stays-fixed': 'A model needed 61 [questions] for a spreadsheet, and a rule 35.',
    'how-much-can-go': '[Icons] were left out, until a folded menu had no room for words.',
    'before-it-helps': 'An owner is asked [one thing at a time], with no formula in it.' } },
];
