// An agent that tidies up somebody's files. It may do what that person allows, for as long as they allow it.
/** Moves one file after the other. `authority` decides. The agent does not. */
export async function tidy({ files, person, authority, move, report }) {
  const allowed = async () => { const { body } = await authority.check('files.move', person); return { yes: body.decision === 'allow', why: body.reason }; };
  let answer;
  for (const file of files) {
    answer = await allowed();
    if (!answer.yes) { await report({ stopped: file, why: answer.why }); return; }
    await move(file);
  }
}
