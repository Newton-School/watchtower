import { describe, expect, it } from 'vitest';
import { buildOrchestratorPrompt } from '../src/agentic/prReviewOrchestrator.js';

const params = {
  recallBlock: '',
  prContext: { url: 'https://github.com/o/r/pull/1', owner: 'o', repo: 'r', number: 1 },
  prMeta: { title: 'Fix bug' },
  policyBlock: 'policy',
  threadContext: 'thread',
  diff: '+const a = 1;',
  skills: [],
  backendId: 'claude-code',
  forceDiffOnly: false,
} satisfies Parameters<typeof buildOrchestratorPrompt>[0];

describe('orchestrator prompt', () => {
  it('reads a truncated diff from the local base ref, without a network command', () => {
    const prompt = buildOrchestratorPrompt({ ...params, diffTruncated: true, baseRef: 'release' });
    expect(prompt).toContain('git diff origin/release...HEAD');
    // The same prompt bans every network command.
    expect(prompt).toContain('any network command');
    expect(prompt).not.toContain('git fetch');
  });

  it('offers subagents without naming a tool the CLI may rename', () => {
    const prompt = buildOrchestratorPrompt(params);
    expect(prompt).toContain('You may spawn subagents');
    expect(prompt).not.toContain('Task tool');
  });
});
