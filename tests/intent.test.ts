import { describe, expect, it } from 'vitest';
import { classifySearchIntent } from '../src/core/intent';
import type { BriefInput } from '../src/core/types';

function makeInput(overrides: Partial<BriefInput>): BriefInput {
  return {
    primaryKeyword: 'آموزش سئو داخلی',
    secondaryKeywords: [],
    contentType: 'guide',
    targetAudience: 'کارشناسان محتوا',
    goal: 'educate',
    tone: 'حرفه‌ای و صمیمی',
    targetWordCount: 1500,
    brandName: '',
    mandatoryPoints: [],
    forbiddenPoints: [],
    ...overrides,
  };
}

describe('classifySearchIntent', () => {
  it('classifies informational educational queries with transparent rule signals', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'آموزش چگونه بریف محتوایی بنویسیم',
        contentType: 'guide',
        goal: 'educate',
      })
    );

    expect(result.primary).toBe('informational');
    expect(result.confidence).toBe('high');
    expect(result.isHeuristicOnly).toBe(true);
    expect(result.matchedSignals.some((s) => s.term === 'آموزش')).toBe(true);
    expect(result.mismatchWarning).toBeUndefined();
  });

  it('classifies commercial comparison queries accurately', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'مقایسه منیزیم گلیسینات و سیترات',
        contentType: 'comparison',
        goal: 'educate',
      })
    );

    expect(result.primary).toBe('commercial');
    expect(result.primaryLabel).toContain('بررسی تجاری');
    expect(result.matchedSignals.some((s) => s.term === 'مقایسه')).toBe(true);
  });

  it('classifies transactional purchase queries and detects secondary intent', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'خرید و بررسی قیمت اسپرسوساز خانگی',
        secondaryKeywords: ['بهترین اسپرسوساز خانگی', 'مقایسه مدل‌ها'],
        contentType: 'category',
        goal: 'sell',
      })
    );

    expect(result.primary).toBe('transactional');
    expect(result.matchedSignals.some((s) => s.term === 'خرید')).toBe(true);
    expect(result.matchedSignals.some((s) => s.term === 'قیمت')).toBe(true);
  });

  it('flags mismatch when transactional keyword is paired with educational article', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'خرید آنلاین لپ تاپ گیمینگ',
        contentType: 'guide',
        goal: 'sell',
      })
    );

    expect(result.mismatchWarning).toBeDefined();
    expect(result.mismatchWarning).toContain('تراکنشی');
  });

  it('flags mismatch when informational keyword is paired with product page', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'سئو تکنیکال چیست',
        contentType: 'product',
        goal: 'educate',
      })
    );

    expect(result.mismatchWarning).toBeDefined();
    expect(result.mismatchWarning).toContain('اطلاعاتی');
  });

  it('adds navigational signal when brand name appears in primary keyword', () => {
    const result = classifySearchIntent(
      makeInput({
        primaryKeyword: 'ورود به پنل هم مسیر',
        brandName: 'هم‌مسیر',
        contentType: 'landing',
        goal: 'lead',
      })
    );

    expect(result.primary).toBe('navigational');
    expect(result.matchedSignals.some((s) => s.source === 'brand')).toBe(true);
  });
});
