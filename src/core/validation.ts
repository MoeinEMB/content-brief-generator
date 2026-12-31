import {
  CONTENT_GOALS,
  CONTENT_TYPES,
  type BriefInput,
  type ContentBrief,
  type SavedDraft,
} from './types';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const VALID_TYPE_SET = new Set<string>(CONTENT_TYPES.map((t) => t.value));
const VALID_GOAL_SET = new Set<string>(CONTENT_GOALS.map((g) => g.value));

export function validateBriefInput(input: BriefInput): ValidationResult {
  const errors: Record<string, string> = {};

  const keyword = input.primaryKeyword.trim();
  if (!keyword) {
    errors.primaryKeyword = 'لطفاً کلمه کلیدی اصلی را وارد کنید.';
  } else if (keyword.length < 2) {
    errors.primaryKeyword = 'کلمه کلیدی اصلی باید دست‌کم ۲ کاراکتر داشته باشد.';
  } else if (keyword.length > 120) {
    errors.primaryKeyword = 'کلمه کلیدی اصلی بهتر است کوتاه‌تر از ۱۲۰ کاراکتر باشد.';
  }

  if (!VALID_TYPE_SET.has(input.contentType)) {
    errors.contentType = 'نوع محتوای انتخاب‌شده معتبر نیست.';
  }

  if (!VALID_GOAL_SET.has(input.goal)) {
    errors.goal = 'هدف محتوای انتخاب‌شده معتبر نیست.';
  }

  if (
    !Number.isFinite(input.targetWordCount) ||
    input.targetWordCount < 300 ||
    input.targetWordCount > 5000
  ) {
    errors.targetWordCount = 'تعداد کلمه باید بین ۳۰۰ تا ۵۰۰۰ باشد.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isContentBriefLike(value: unknown): value is ContentBrief {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    obj.schemaVersion === '1.0.0' &&
    typeof obj.id === 'string' &&
    typeof obj.input === 'object' &&
    obj.input !== null &&
    typeof (obj.input as Record<string, unknown>).primaryKeyword === 'string' &&
    typeof obj.intent === 'object' &&
    obj.intent !== null &&
    typeof obj.metadata === 'object' &&
    obj.metadata !== null &&
    typeof obj.outline === 'object' &&
    obj.outline !== null &&
    Array.isArray((obj.outline as Record<string, unknown>).sections) &&
    Array.isArray(obj.faqs) &&
    Array.isArray(obj.eeat) &&
    Array.isArray(obj.internalLinks) &&
    Array.isArray(obj.ctas) &&
    Array.isArray(obj.checklist) &&
    Array.isArray(obj.warnings)
  );
}

export function isSavedDraftLike(value: unknown): value is SavedDraft {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.savedAt === 'string' &&
    isContentBriefLike(obj.brief)
  );
}
