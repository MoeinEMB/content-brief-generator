import { describe, expect, it } from 'vitest';
import { generateContentBrief } from '../src/core/generator';
import { BRIEF_TEMPLATES } from '../src/core/templates';
import { validateBriefInput } from '../src/core/validation';

describe('content brief generator', () => {
  it('generates complete valid briefs for every industry template', () => {
    const fixedDate = new Date('2026-06-15T00:00:00.000Z');

    for (const template of BRIEF_TEMPLATES) {
      const validation = validateBriefInput(template.input);
      expect(validation.valid).toBe(true);

      const brief = generateContentBrief(template.input, fixedDate);
      expect(brief.ruleBasedOnly).toBe(true);
      expect(brief.schemaVersion).toBe('1.0.0');
      expect(brief.metadata.titles.length).toBeGreaterThanOrEqual(4);
      expect(brief.metadata.metaDescriptions.length).toBeGreaterThanOrEqual(3);
      expect(brief.outline.totalWords).toBe(template.input.targetWordCount);
      expect(brief.faqs.length).toBeGreaterThanOrEqual(3);
      expect(brief.eeat.length).toBeGreaterThanOrEqual(4);
      expect(brief.internalLinks.length).toBeGreaterThanOrEqual(3);
      expect(brief.ctas.length).toBe(2);
      expect(brief.checklist.length).toBeGreaterThanOrEqual(10);
      expect(brief.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('rejects missing primary keyword cleanly', () => {
    const invalid = {
      ...BRIEF_TEMPLATES[0].input,
      primaryKeyword: '   ',
    };

    expect(validateBriefInput(invalid).valid).toBe(false);
    expect(() => generateContentBrief(invalid)).toThrow();
  });

  it('clamps out-of-range word counts safely during generation', () => {
    const brief = generateContentBrief({
      ...BRIEF_TEMPLATES[0].input,
      targetWordCount: 50,
    });
    expect(brief.outline.totalWords).toBe(300);
  });
});
