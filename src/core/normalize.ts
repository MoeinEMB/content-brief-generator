const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function normalizePersianChars(input: string): string {
  return input
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ئ/g, 'ئ')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإآ]/g, (ch) => (ch === 'آ' ? 'آ' : 'ا'))
    .replace(/ؤ/g, 'و');
}

export function collapseWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

export function cleanDisplayText(input: string): string {
  return collapseWhitespace(
    input
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\u200f|\u200e/g, '')
  );
}

/**
 * Normalizes text for deterministic rule matching:
 * - Unifies Arabic/Persian letter variants (ي/ك/ة/أ/إ)
 * - Converts Persian/Arabic digits to ASCII digits
 * - Converts ZWNJ (نیم‌فاصله) to regular space so "نرم‌افزار" matches "نرم افزار"
 * - Lowercases Latin tokens and collapses spaces
 */
export function normalizeForMatch(input: string): string {
  return collapseWhitespace(
    toEnglishDigits(normalizePersianChars(input))
      .replace(/آ/g, 'ا')
      .replace(/\u200c/g, ' ')
      .replace(/[.,،؛:!?؟()[\]{}"'«»/\\|—–\-_+*=]+/g, ' ')
      .toLowerCase()
  );
}

/**
 * Checks whether `phrase` matches inside `haystack` on token boundaries
 * (so "خرید" matches "خرید لپ تاپ" without matching random partial letters).
 */
export function containsPhrase(haystack: string, phrase: string): boolean {
  const normHaystack = normalizeForMatch(haystack);
  const normPhrase = normalizeForMatch(phrase);
  if (!normHaystack || !normPhrase) {
    return false;
  }
  const paddedHaystack = ` ${normHaystack} `;
  const paddedPhrase = ` ${normPhrase} `;
  return paddedHaystack.includes(paddedPhrase);
}

export function tokenize(input: string): string[] {
  const normalized = normalizeForMatch(input);
  if (!normalized) {
    return [];
  }
  return normalized.split(' ').filter((token) => token.length > 1);
}

export function parseKeywordList(raw: string, primaryKeyword = ''): string[] {
  const primaryNorm = normalizeForMatch(primaryKeyword);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(/[,،;؛\n]+/)) {
    const cleaned = cleanDisplayText(part);
    const norm = normalizeForMatch(cleaned);
    if (!norm || norm === primaryNorm || seen.has(norm)) {
      continue;
    }
    seen.add(norm);
    result.push(cleaned);
  }

  return result;
}

export function dedupeKeywords(keywords: string[], primaryKeyword = ''): string[] {
  return parseKeywordList(keywords.join('\n'), primaryKeyword);
}

export function parseLineList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const line of raw.split(/\n+/)) {
    const cleaned = cleanDisplayText(line.replace(/^[-*•\u2022]+\s*/, ''));
    const norm = normalizeForMatch(cleaned);
    if (!norm || seen.has(norm)) {
      continue;
    }
    seen.add(norm);
    result.push(cleaned);
  }

  return result;
}

export function countChars(text: string): number {
  return Array.from(text.trim()).length;
}

export function slugifyFilename(input: string, fallback = 'content-brief'): string {
  const cleaned = cleanDisplayText(toEnglishDigits(input))
    .replace(/\u200c/g, '-')
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

  if (!cleaned) {
    return fallback;
  }

  return cleaned.slice(0, 64).replace(/-$/g, '') || fallback;
}

export function formatWordCountFa(count: number): string {
  const formatted = count.toLocaleString('en-US');
  return `${toPersianDigits(formatted)} کلمه`;
}

/**
 * Attempts to extract two compared subjects from Persian or English comparison keywords.
 * Examples:
 * - "مقایسه منیزیم گلیسینات و سیترات" -> ["منیزیم گلیسینات", "سیترات"] (or smart prefix carry)
 * - "ری‌اکت در برابر ویو" -> ["ری‌اکت", "ویو"]
 * - "تفاوت آیفون ۱۵ و ۱۶" -> ["آیفون ۱۵", "۱۶"]
 * - "Next.js vs Remix" -> ["Next.js", "Remix"]
 */
export function extractComparisonSubjects(primaryKeyword: string): [string, string] | undefined {
  const cleaned = cleanDisplayText(primaryKeyword);

  // Explicit separators like "در برابر", "یا", "vs", "versus"
  const explicitMatch = cleaned.match(
    /^(?:مقایسه|بررسی تفاوت|تفاوت|فرق)?\s*(.+?)\s+(?:در برابر|مقابل|vs\.?|versus)\s+(.+)$/i
  );
  if (explicitMatch?.[1] && explicitMatch?.[2]) {
    const a = cleanDisplayText(explicitMatch[1]);
    const b = cleanDisplayText(explicitMatch[2]);
    if (a.length >= 2 && b.length >= 2) {
      return [a, b];
    }
  }

  // Pattern: "مقایسه X و Y" or "تفاوت X و Y" or "فرق X و Y"
  const prefixMatch = cleaned.match(
    /^(?:مقایسه|بررسی تفاوت|تفاوت بین|تفاوت|فرق بین|فرق)\s+(.+?)\s+و\s+(.+)$/i
  );
  if (prefixMatch?.[1] && prefixMatch?.[2]) {
    const rawA = cleanDisplayText(prefixMatch[1]);
    const rawB = cleanDisplayText(prefixMatch[2]);
    if (rawA.length >= 2 && rawB.length >= 2) {
      // Carry shared noun prefix if B is a single short modifier (e.g. "منیزیم گلیسینات" و "سیترات")
      const wordsA = rawA.split(' ');
      const wordsB = rawB.split(' ');
      if (wordsA.length >= 2 && wordsB.length === 1) {
        return [rawA, `${wordsA[0]} ${rawB}`];
      }
      return [rawA, rawB];
    }
  }

  // Pattern: "X یا Y" when short and balanced
  const orMatch = cleaned.match(/^(.+?)\s+یا\s+(.+?)(?:\s*[؟?])?$/);
  if (orMatch?.[1] && orMatch?.[2]) {
    const a = cleanDisplayText(orMatch[1]);
    const b = cleanDisplayText(orMatch[2]);
    if (a.length >= 2 && b.length >= 2 && a.split(' ').length <= 4 && b.split(' ').length <= 4) {
      return [a, b];
    }
  }

  return undefined;
}
