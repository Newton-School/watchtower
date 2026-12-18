import { describe, expect, it, vi } from 'vitest';
import { addOutcomeReaction, addReactionWithDoneFallback, outcomeReactionFor } from '../src/slack/outcomeReaction.js';

describe('outcomeReactionFor', () => {
  it('stamps finished runs with :done:', () => {
    expect(outcomeReactionFor('SUCCESS')).toBe('done');
  });

  it('leaves skipped runs with no emoji', () => {
    expect(outcomeReactionFor('SKIPPED')).toBeUndefined();
  });

  it('keeps :zzz: for parked runs and :x: for the rest', () => {
    expect(outcomeReactionFor('PAUSED')).toBe('zzz');
    expect(outcomeReactionFor('FAILED')).toBe('x');
    expect(outcomeReactionFor('CANCELLED')).toBe('x');
  });
});

describe('addOutcomeReaction', () => {
  it('adds :done: once when Slack takes it', async () => {
    const add = vi.fn(async (_name: string) => undefined);
    await expect(addOutcomeReaction(add, 'SUCCESS')).resolves.toBe('done');
    expect(add.mock.calls).toEqual([['done']]);
  });

  it('falls back to ✅ when the workspace has no :done: emoji', async () => {
    const add = vi.fn(async (name: string) => (name === 'done' ? 'invalid_name' : undefined));
    await expect(addOutcomeReaction(add, 'SUCCESS')).resolves.toBe('white_check_mark');
    expect(add.mock.calls).toEqual([['done'], ['white_check_mark']]);
  });

  it('does not retry other failures', async () => {
    const add = vi.fn(async (_name: string) => 'already_reacted');
    await expect(addOutcomeReaction(add, 'SUCCESS')).resolves.toBeUndefined();
    expect(add.mock.calls).toEqual([['done']]);
  });

  it('adds nothing for a skipped run', async () => {
    const add = vi.fn(async (_name: string) => undefined);
    await expect(addOutcomeReaction(add, 'SKIPPED')).resolves.toBeUndefined();
    expect(add).not.toHaveBeenCalled();
  });

  it('never swaps :x: or :zzz: for ✅', async () => {
    const add = vi.fn(async (_name: string) => 'invalid_name');
    await expect(addOutcomeReaction(add, 'FAILED')).resolves.toBeUndefined();
    await expect(addOutcomeReaction(add, 'PAUSED')).resolves.toBeUndefined();
    expect(add.mock.calls).toEqual([['x'], ['zzz']]);
  });
});

describe('addReactionWithDoneFallback', () => {
  it('adds any other emoji as is, with no fallback', async () => {
    const add = vi.fn(async (_name: string) => 'invalid_name');
    await expect(addReactionWithDoneFallback(add, 'memo')).resolves.toBeUndefined();
    expect(add.mock.calls).toEqual([['memo']]);
  });

  it('reports nothing landed when the ✅ fallback fails too', async () => {
    const add = vi.fn(async (name: string) => (name === 'done' ? 'invalid_name' : 'ratelimited'));
    await expect(addReactionWithDoneFallback(add, 'done')).resolves.toBeUndefined();
    expect(add.mock.calls).toEqual([['done'], ['white_check_mark']]);
  });
});
