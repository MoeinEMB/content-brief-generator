import { describe, expect, it } from 'vitest';
import { generateContentBrief } from '../src/core/generator';
import { briefToJson, briefToMarkdown, buildExportFilename } from '../src/core/markdown';
import { BRIEF_TEMPLATES } from '../src/core/templates';

describe('markdown and json exporters', () => {
  const fixedDate = new Date('2026-06-15T10:30:00.000Z');

  it('exports structured Markdown with frontmatter, outline table, checklist, and disclaimer', () => {
    const brief = generateContentBrief(BRIEF_TEMPLATES[0].input, fixedDate);
    brief.checklist[0].checked = true;
    const md = briefToMarkdown(brief);

    expect(md.startsWith('---\n')).toBe(true);
    expect(md).toContain('rule_based_only: true');
    expect(md).toContain('target_word_count: 1800');
    expect(md).toContain(`# بریف محتوایی: ${brief.input.primaryKeyword}`);
    expect(md).toContain('## ۲. قصد جست‌وجوی احتمالی');
    expect(md).toContain('## ۳. پیشنهادهای Title و Meta Description');
    expect(md).toContain('## ۴. ساختار پیشنهادی محتوا (H1 / H2 / H3)');
    expect(md).toContain('## ۵. سؤال‌های پرتکرار مرتبط (FAQ)');
    expect(md).toContain('## ۶. نکات E-E-A-T و شواهد مورد نیاز از نویسنده');
    expect(md).toContain('## ۷. پیشنهاد لینک داخلی و Anchor Text');
    expect(md).toContain('## ۸. پیشنهاد فراخوان به اقدام (CTA)');
    expect(md).toContain('## ۹. چک‌لیست سئو و ویرایش پیش از انتشار');
    expect(md).toContain('## ۱۰. هشدار درباره ادعاهای نیازمند منبع');
    expect(md).toContain('- [x] (');
    expect(md).toContain('Rule-based');
  });

  it('omits YAML frontmatter when includeFrontmatter is false', () => {
    const brief = generateContentBrief(BRIEF_TEMPLATES[1].input, fixedDate);
    const md = briefToMarkdown(brief, { includeFrontmatter: false });

    expect(md.startsWith('# بریف محتوایی:')).toBe(true);
    expect(md).not.toContain('rule_based_only: true');
  });

  it('escapes pipe characters inside markdown tables', () => {
    const brief = generateContentBrief(BRIEF_TEMPLATES[1].input, fixedDate);
    brief.outline.sections[0].heading = 'بخش اول | مقایسه سریع';
    const md = briefToMarkdown(brief);

    expect(md).toContain('بخش اول \\| مقایسه سریع');
  });

  it('exports valid JSON preserving edited fields and schema metadata', () => {
    const brief = generateContentBrief(BRIEF_TEMPLATES[2].input, fixedDate);
    brief.outline.h1 = 'عنوان ویرایش‌شده دستی';
    brief.editedSections = ['outline'];

    const jsonString = briefToJson(brief);
    const parsed = JSON.parse(jsonString) as Record<string, unknown>;

    expect(parsed.schemaVersion).toBe('1.0.0');
    expect(parsed.ruleBasedOnly).toBe(true);
    expect((parsed.outline as { h1: string }).h1).toBe('عنوان ویرایش‌شده دستی');
    expect(parsed.editedSections).toEqual(['outline']);
  });

  it('builds safe filenames for md and json exports', () => {
    expect(buildExportFilename('آموزش مدیریت پروژه', 'md')).toBe(
      'آموزش-مدیریت-پروژه-brief.md'
    );
    expect(buildExportFilename('SaaS Content Brief', 'json')).toBe(
      'saas-content-brief-brief.json'
    );
  });
});
