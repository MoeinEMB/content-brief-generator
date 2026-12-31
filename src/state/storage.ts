import { isContentBriefLike, isSavedDraftLike } from '../core/validation';
import type { ContentBrief, SavedDraft } from '../core/types';

export const ACTIVE_DRAFT_KEY = 'cbg.active_brief.v1';
export const SAVED_DRAFTS_KEY = 'cbg.saved_drafts.v1';
export const MAX_SAVED_DRAFTS = 25;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadActiveBrief(storage: StorageLike | null = getDefaultStorage()): ContentBrief | null {
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(ACTIVE_DRAFT_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isContentBriefLike(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveActiveBrief(
  brief: ContentBrief,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(brief));
    return true;
  } catch {
    return false;
  }
}

export function clearActiveBrief(storage: StorageLike | null = getDefaultStorage()): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(ACTIVE_DRAFT_KEY);
  } catch {
    // Ignore storage removal errors in restricted environments.
  }
}

export function loadSavedDrafts(storage: StorageLike | null = getDefaultStorage()): SavedDraft[] {
  if (!storage) {
    return [];
  }
  try {
    const raw = storage.getItem(SAVED_DRAFTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isSavedDraftLike);
  } catch {
    return [];
  }
}

export function saveDraftEntry(
  brief: ContentBrief,
  title?: string,
  storage: StorageLike | null = getDefaultStorage()
): { saved: boolean; drafts: SavedDraft[]; draft: SavedDraft } {
  const existing = loadSavedDrafts(storage);
  const now = new Date().toISOString();
  const cleanTitle = (title ?? brief.input.primaryKeyword).trim() || 'پیش‌نویس بدون عنوان';
  const entry: SavedDraft = {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: cleanTitle,
    savedAt: now,
    brief: {
      ...brief,
      updatedAt: now,
    },
  };

  const next = [entry, ...existing].slice(0, MAX_SAVED_DRAFTS);
  if (!storage) {
    return { saved: false, drafts: existing, draft: entry };
  }
  try {
    storage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(next));
    return { saved: true, drafts: next, draft: entry };
  } catch {
    return { saved: false, drafts: existing, draft: entry };
  }
}

export function deleteDraftEntry(
  draftId: string,
  storage: StorageLike | null = getDefaultStorage()
): SavedDraft[] {
  const next = loadSavedDrafts(storage).filter((item) => item.id !== draftId);
  if (storage) {
    try {
      storage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors on delete.
    }
  }
  return next;
}
