import { describe, expect, it } from 'vitest';
import {
  detectYmylCategories,
  generateChecklist,
  generateClaimWarnings,
  generateEeatItems,
  generateInternalLinks,
} from '../src/core/guidance';
import { generateOutline } from '../src/core/outline';
import type { BriefInput } from '../src/core/types';

function makeInput(overrides: Partial<BriefInput>): BriefInput {
  return {
    primaryKeyword: 'آموزش نوشتن بریف محتوا',
    secondaryKeywords: ['ساختار مقاله سئو', 'قصد جستجو'],
    contentType: 'guide',
    targetAudience: 'نویسندگان سئو',
    goal: 'educate',
    tone: 'حرفه‌ای و صمیمی',
    targetWordCount: 1500,
    brandName: 'سئومیز',
    mandatoryPoints: ['درج مثال عملی از جدول تیتربندی'],
    forbiddenPoints: ['ادعای تضمین رتبه اول گوگل'],
    ...overrides,
  };
}

describe('guidance and warnings', () => {
  it('detects health and finance-legal YMYL domains accurately', () => {
    expect(
      detectYmylCategories(makeInput({ primaryKeyword: 'مقایسه مکمل منیزیم گلیسینات و سیترات' }))
    ).toContain('health');
    expect(
      detectYmylCategories(makeInput({ primaryKeyword: 'مشاوره مالیاتی و تنظیم اظهارنامه' }))
    ).toContain('finance-legal');
    expect(detectYmylCategories(makeInput({ primaryKeyword: 'قهوه تخصصی عربیکا' }))).toEqual([]);
  });

  it('adds domain-specific E-E-A-T items for YMYL health topics', () => {
    const items = generateEeatItems(makeInput({ primaryKeyword: 'عوارض قرص منیزیم' }));
    expect(items.length).toBeGreaterThan(4);
    expect(items.some((item) => item.id === 'eeat-ymyl-health')).toBe(true);
  });

  it('converts mandatory and forbidden points into brand checklist items', () => {
    const input = makeInput({});
    const checklist = generateChecklist(input, ['Article', 'FAQPage']);

    expect(checklist.some((c) => c.label.includes('درج مثال عملی از جدول تیتربندی'))).toBe(true);
    expect(checklist.some((c) => c.label.includes('ادعای تضمین رتبه اول گوگل'))).toBe(true);
    expect(checklist.some((c) => c.label.includes('نیم‌فاصله'))).toBe(true);
  });

  it('flags superlatives, pricing/time sensitivity, and brand keyword conflicts', () => {
    const warnings = generateClaimWarnings(
      makeInput({
        primaryKeyword: 'بهترین دوره سئو تضمینی با قیمت ۵ میلیون',
        forbiddenPoints: ['تضمینی'],
      })
    );

    expect(warnings.some((w) => w.category === 'superlative')).toBe(true);
    expect(warnings.some((w) => w.category === 'pricing-time')).toBe(true);
    expect(warnings.some((w) => w.category === 'brand-conflict')).toBe(true);
    expect(warnings.some((w) => w.category === 'editorial')).toBe(true);
  });

  it('links internal link placement sections directly to generated outline headings', () => {
    const input = makeInput({});
    const outline = generateOutline(input);
    const headings = new Set(outline.sections.map((s) => s.heading));
    const links = generateInternalLinks(input, outline);

    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const link of links) {
      expect(headings.has(link.placementSection)).toBe(true);
    }
  });
});
