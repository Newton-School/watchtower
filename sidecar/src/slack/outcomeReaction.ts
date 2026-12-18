import type { WorkflowStatus } from '../types/contracts.js';

/**
 * miniOG's "done" mark in Slack: the workspace's custom :done: stamp, used
 * wherever a ✅ would say "finished" (the emoji on a finished run's message,
 * "Plan executed.", a deploy that went live). Slack answers `invalid_name`
 * to a reaction the workspace doesn't have (the emoji was deleted, or this
 * is another workspace), and ✅ stands in there.
 */
export const DONE_REACTION = 'done';
export const DONE_FALLBACK_REACTION = 'white_check_mark';

/**
 * The emoji that replaces :eyes: on the message that started a run, once the
 * run ends. A skipped run did no work, so it gets none.
 */
export function outcomeReactionFor(status: WorkflowStatus): string | undefined {
  if (status === 'SUCCESS') return DONE_REACTION;
  if (status === 'SKIPPED') return undefined;
  // Parked, mention me to resume: distinct from a failure.
  if (status === 'PAUSED') return 'zzz';
  return 'x';
}

/**
 * Adds `name` through `add`, which resolves to the Slack error code when the
 * reaction failed and to undefined when it landed. :done: falls back to ✅
 * where the workspace has no :done:. Resolves to the emoji that landed, if any.
 */
export async function addReactionWithDoneFallback(
  add: (name: string) => Promise<string | undefined>,
  name: string,
): Promise<string | undefined> {
  const failure = await add(name);
  if (failure === undefined) return name;
  if (name === DONE_REACTION && failure === 'invalid_name') {
    return (await add(DONE_FALLBACK_REACTION)) === undefined ? DONE_FALLBACK_REACTION : undefined;
  }
  return undefined;
}

export async function addOutcomeReaction(
  add: (name: string) => Promise<string | undefined>,
  status: WorkflowStatus,
): Promise<string | undefined> {
  const name = outcomeReactionFor(status);
  return name ? addReactionWithDoneFallback(add, name) : undefined;
}
