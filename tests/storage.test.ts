import { describe, expect, it } from 'vitest';
import { generateContentBrief } from '../src/core/generator';
import { BRIEF_TEMPLATES } from '../src/core/templates';
import {
  ACTIVE_DRAFT_KEY,
  SAVED_DRAFTS_KEY,
  clearActiveBrief,
  deleteDraftEntry,
  loadActiveBrief,
  loadSavedDrafts,
  saveActiveBrief,
  saveDraftEntry,
  type StorageLike,
} from '../src/state/storage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('browser draft storage', () => {
  it('saves, loads, and clears the active brief', () => {
    const storage = createMemoryStorage();
    const brief = generateContentBrief(BRIEF_TEMPLATES[0].input);

    expect(loadActiveBrief(storage)).toBeNull();
    expect(saveActiveBrief(brief, storage)).toBe(true);
    expect(loadActiveBrief(storage)?.input.primaryKeyword).toBe(brief.input.primaryKeyword);

    clearActiveBrief(storage);
    expect(loadActiveBrief(storage)).toBeNull();
  });

  it('handles corrupt JSON in storage gracefully', () => {
    const storage = createMemoryStorage();
    storage.setItem(ACTIVE_DRAFT_KEY, '{not-json');
    storage.setItem(SAVED_DRAFTS_KEY, 'invalid');

    expect(loadActiveBrief(storage)).toBeNull();
    expect(loadSavedDrafts(storage)).toEqual([]);
  });

  it('saves and deletes named draft entries safely', () => {
    const storage = createMemoryStorage();
    const brief = generateContentBrief(BRIEF_TEMPLATES[1].input);

    const saved = saveDraftEntry(brief, 'پیش‌نویس اول کانبان', storage);
    expect(saved.saved).toBe(true);
    expect(saved.drafts).toHaveLength(1);
    expect(loadSavedDrafts(storage)[0].title).toBe('پیش‌نویس اول کانبان');

    const remaining = deleteDraftEntry(saved.draft.id, storage);
    expect(remaining).toHaveLength(0);
    expect(loadSavedDrafts(storage)).toEqual([]);
  });
});
