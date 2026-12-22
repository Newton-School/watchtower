const CORE_RULES = [
  '- Many readers are not native English speakers, so use common words and plain, complete sentences.',
  '- Other rules in this prompt set the length, the tone and the output format, and they win over this section.',
  '- If the text must be short, leave out whole points. Do not drop articles, verbs or subjects to make text shorter.',
  '- Keep every fact, option and warning that the answer needs.',
  '- Code, identifiers, commands, file paths, product names and exact error text stay as they are. Exception: replace secrets, tokens, passwords and connection strings inside them with [redacted]. Also replace personal data that the user did not ask for. Never change a file path.',
].join('\n');

export const CORE_STYLE_BLOCK = `Writing style for user-facing text:
${CORE_RULES}`;

export const REPLY_STYLE_BLOCK = `Writing style for the reply:
- Lead with the answer.
${CORE_RULES}
- Use a bullet list for steps or for several parallel items.`;

export const REVIEW_TEXT_RULE = `Writing style for the JSON text fields:
- These rules apply only to the text inside "message", "suggestion" and "summaryNotes" entries. They do not change the JSON-only output rule.
- These fields are posted to GitHub. Replace secrets, tokens, passwords, connection strings and personal data from the diff or from command output with [redacted].
- If this prompt tells you to start a text with "Still open: ", "Regressed: " or "Addressed since last review: ", keep that prefix exactly.
- Write each "message" as plain sentences, not as a bullet list.
- Write each "suggestion" on one line. Start with a sentence that tells what to change. Put code in single backticks. Do not use code fences or line breaks.
- If you have no concrete fix, leave out the "suggestion" field. Do not send an empty string.
${CORE_RULES}`;
