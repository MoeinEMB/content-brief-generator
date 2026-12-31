import { describe, expect, it } from 'vitest';
import { distributeWordBudget, generateOutline } from '../src/core/outline';
import type { BriefInput, ContentType } from '../src/core/types';

function makeInput(overrides: Partial<BriefInput>): BriefInput {
  return {
    primaryKeyword: 'مدیریت تسک تیمی',
    secondaryKeywords: ['بورد کانبان', 'محدودیت WIP', 'تفاوت کانبان و اسکرام'],
    contentType: 'guide',
    targetAudience: 'مدیران محصول',
    goal: 'educate',
    tone: 'حرفه‌ای و صمیمی',
    targetWordCount: 1650,
    brandName: 'هم‌مسیر',
    mandatoryPoints: [],
    forbiddenPoints: [],
    ...overrides,
  };
}

describe('outline generation', () => {
  it('distributes word budgets so the sum ALWAYS equals targetWordCount', () => {
    const cases = [
      { total: 350, ratios: [0.2, 0.3, 0.5] },
      { total: 1000, ratios: [0.14, 0.14, 0.28, 0.16, 0.14, 0.14] },
      { total: 1777, ratios: [0.12, 0.18, 0.18, 0.18, 0.18, 0.16] },
      { total: 2501, ratios: [0.15, 0.25, 0.2, 0.15, 0.15, 0.1] },
    ];

    for (const c of cases) {
      const distributed = distributeWordBudget(c.total, c.ratios);
      expect(distributed.reduce((sum, n) => sum + n, 0)).toBe(c.total);
      expect(distributed.every((n) => Number.isInteger(n) && n > 0)).toBe(true);
    }
  });

  it('produces exact total word count across all 6 content types', () => {
    const types: ContentType[] = [
      'guide',
      'product',
      'category',
      'comparison',
      'buying-guide',
      'landing',
    ];

    for (const contentType of types) {
      const target = 1337;
      const outline = generateOutline(makeInput({ contentType, targetWordCount: target }));
      const sum = outline.sections.reduce((acc, s) => acc + s.targetWords, 0);
      expect(outline.totalWords).toBe(target);
      expect(sum).toBe(target);
      expect(outline.h1.length).toBeGreaterThan(3);
      expect(outline.sections.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('personalizes comparison headings using extracted subjects', () => {
    const outline = generateOutline(
      makeInput({
        primaryKeyword: 'مقایسه منیزیم گلیسینات و سیترات',
        contentType: 'comparison',
        targetWordCount: 1500,
      })
    );

    expect(outline.comparisonSubjects).toEqual(['منیزیم گلیسینات', 'منیزیم سیترات']);
    expect(outline.h1).toContain('منیزیم گلیسینات');
    expect(outline.h1).toContain('منیزیم سیترات');
    expect(outline.sections.some((s) => s.heading.includes('منیزیم گلیسینات'))).toBe(true);
    expect(outline.sections.some((s) => s.heading.includes('منیزیم سیترات'))).toBe(true);
  });

  it('assigns every secondary keyword to a section exactly once', () => {
    const secondaryKeywords = ['بورد کانبان', 'محدودیت WIP', 'گلوگاه جریان کار', 'اسکرام'];
    const outline = generateOutline(makeInput({ secondaryKeywords }));
    const assigned = outline.sections.flatMap((s) => s.assignedKeywords);

    expect(assigned.sort()).toEqual([...secondaryKeywords].sort());
  });

  it('scales guide outline depth for long-form content', () => {
    const shortOutline = generateOutline(makeInput({ targetWordCount: 600, contentType: 'guide' }));
    const longOutline = generateOutline(makeInput({ targetWordCount: 2400, contentType: 'guide' }));

    expect(longOutline.sections.length).toBeGreaterThan(shortOutline.sections.length);
  });
});
