import { slugifyFilename } from './normalize';
import {
  CONTENT_GOAL_MAP,
  CONTENT_TYPE_MAP,
  type ContentBrief,
  type WarningSeverity,
} from './types';

export interface MarkdownExportOptions {
  includeFrontmatter?: boolean;
}

const SEVERITY_LABEL: Record<WarningSeverity, string> = {
  high: 'بالا',
  medium: 'متوسط',
  info: 'یادآوری',
};

function escapeYamlString(value: string): string {
  return JSON.stringify(value);
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export function briefToMarkdown(
  brief: ContentBrief,
  options: MarkdownExportOptions = {}
): string {
  const { includeFrontmatter = true } = options;
  const { input, intent, metadata, outline } = brief;
  const typeLabel = CONTENT_TYPE_MAP[input.contentType].label;
  const goalLabel = CONTENT_GOAL_MAP[input.goal].label;
  const selectedTitle =
    metadata.titles.find((t) => t.id === metadata.selectedTitleId) ?? metadata.titles[0];
  const selectedMeta =
    metadata.metaDescriptions.find((m) => m.id === metadata.selectedMetaId) ??
    metadata.metaDescriptions[0];

  const lines: string[] = [];

  if (includeFrontmatter) {
    lines.push('---');
    lines.push(`title: ${escapeYamlString(selectedTitle?.text ?? outline.h1)}`);
    lines.push(`primary_keyword: ${escapeYamlString(input.primaryKeyword)}`);
    lines.push(`content_type: ${input.contentType}`);
    lines.push(`goal: ${input.goal}`);
    lines.push(`search_intent: ${intent.primary}`);
    lines.push(`target_word_count: ${outline.totalWords}`);
    lines.push(`rule_based_only: true`);
    lines.push(`schema_version: ${brief.schemaVersion}`);
    lines.push(`updated_at: ${escapeYamlString(brief.updatedAt)}`);
    lines.push('---');
    lines.push('');
  }

  lines.push(`# بریف محتوایی: ${input.primaryKeyword}`);
  lines.push('');
  lines.push(`> **شفافیت تولید:** ${brief.disclaimer}`);
  lines.push('');

  // Overview table
  lines.push('## ۱. مشخصات کلی بریف');
  lines.push('');
  lines.push('| فیلد | مقدار |');
  lines.push('| --- | --- |');
  lines.push(`| کلمه کلیدی اصلی | ${escapeTableCell(input.primaryKeyword)} |`);
  lines.push(
    `| کلمه‌های کلیدی فرعی | ${
      input.secondaryKeywords.length > 0
        ? escapeTableCell(input.secondaryKeywords.join('، '))
        : '—'
    } |`
  );
  lines.push(`| نوع محتوا | ${escapeTableCell(typeLabel)} |`);
  lines.push(`| مخاطب هدف | ${escapeTableCell(input.targetAudience)} |`);
  lines.push(`| هدف محتوا | ${escapeTableCell(goalLabel)} |`);
  lines.push(`| لحن محتوا | ${escapeTableCell(input.tone)} |`);
  lines.push(`| تعداد کلمه تقریبی | ${outline.totalWords} کلمه |`);
  if (input.brandName) {
    lines.push(`| نام برند | ${escapeTableCell(input.brandName)} |`);
  }
  lines.push('');

  if (input.mandatoryPoints.length > 0 || input.forbiddenPoints.length > 0) {
    if (input.mandatoryPoints.length > 0) {
      lines.push('### نکات اجباری');
      lines.push('');
      input.mandatoryPoints.forEach((p) => lines.push(`- ${p}`));
      lines.push('');
    }
    if (input.forbiddenPoints.length > 0) {
      lines.push('### نکات ممنوع و خط قرمزها');
      lines.push('');
      input.forbiddenPoints.forEach((p) => lines.push(`- ${p}`));
      lines.push('');
    }
  }

  // Intent
  lines.push('## ۲. قصد جست‌وجوی احتمالی');
  lines.push('');
  lines.push(`- **قصد اصلی:** ${intent.primaryLabel}`);
  if (intent.secondaryLabel) {
    lines.push(`- **قصد ثانویه:** ${intent.secondaryLabel}`);
  }
  lines.push(`- **میزان شفافیت قواعد:** ${intent.confidenceLabel}`);
  lines.push(`- **توضیح:** ${intent.explanation}`);
  lines.push(`- **انتظار کاربر در صفحه:** ${intent.readerExpectation}`);
  if (intent.mismatchWarning) {
    lines.push(`- **هشدار عدم انطباق:** ${intent.mismatchWarning}`);
  }
  lines.push('');

  // Title & Meta
  lines.push('## ۳. پیشنهادهای Title و Meta Description');
  lines.push('');
  lines.push('### عنوان‌های پیشنهادی (SEO Title)');
  lines.push('');
  metadata.titles.forEach((title) => {
    const marker = title.id === selectedTitle?.id ? ' **(انتخاب‌شده)**' : '';
    lines.push(`- **${title.angle}${marker}:** ${title.text} \`(${title.charCount} کاراکتر)\``);
  });
  lines.push('');
  lines.push('### توضیحات متا (Meta Description)');
  lines.push('');
  metadata.metaDescriptions.forEach((meta) => {
    const marker = meta.id === selectedMeta?.id ? ' **(انتخاب‌شده)**' : '';
    lines.push(`- **${meta.angle}${marker}:** ${meta.text} \`(${meta.charCount} کاراکتر)\``);
  });
  lines.push('');

  // Outline
  lines.push('## ۴. ساختار پیشنهادی محتوا (H1 / H2 / H3)');
  lines.push('');
  lines.push(`**H1:** ${outline.h1}`);
  lines.push('');
  lines.push('| ردیف | تیتر H2 | بودجه کلمه | کلمه‌های فرعی پیشنهادی |');
  lines.push('| --- | --- | --- | --- |');
  outline.sections.forEach((section, idx) => {
    const kws =
      section.assignedKeywords.length > 0
        ? escapeTableCell(section.assignedKeywords.join('، '))
        : '—';
    lines.push(
      `| ${idx + 1} | ${escapeTableCell(section.heading)} | ${section.targetWords} | ${kws} |`
    );
  });
  lines.push('');
  lines.push(`**مجموع بودجه کلمات:** ${outline.totalWords} کلمه`);
  lines.push('');

  outline.sections.forEach((section, idx) => {
    lines.push(`### H2-${idx + 1}: ${section.heading} (${section.targetWords} کلمه)`);
    lines.push('');
    lines.push(`- **راهنمای نگارش:** ${section.purpose}`);
    if (section.assignedKeywords.length > 0) {
      lines.push(`- **کلمات فرعی مرتبط:** ${section.assignedKeywords.join('، ')}`);
    }
    if (section.subsections.length > 0) {
      section.subsections.forEach((sub) => {
        lines.push(`  - **H3:** ${sub.title} — ${sub.note}`);
      });
    }
    lines.push('');
  });

  // FAQs
  lines.push('## ۵. سؤال‌های پرتکرار مرتبط (FAQ)');
  lines.push('');
  brief.faqs.forEach((faq, idx) => {
    lines.push(`${idx + 1}. **${faq.question}**`);
    lines.push(`   - جهت‌دهی پاسخ: ${faq.answerHint}`);
  });
  lines.push('');

  // E-E-A-T
  lines.push('## ۶. نکات E-E-A-T و شواهد مورد نیاز از نویسنده');
  lines.push('');
  brief.eeat.forEach((item) => {
    const check = item.completed ? 'x' : ' ';
    lines.push(`- [${check}] **${item.categoryLabel}:** ${item.recommendation}`);
    lines.push(`  - مثال سند/تجربه: ${item.evidenceExample}`);
  });
  lines.push('');

  // Internal Links
  lines.push('## ۷. پیشنهاد لینک داخلی و Anchor Text');
  lines.push('');
  lines.push('| نوع صفحه مقصد | Anchor Text پیشنهادی | محل قرارگیری | هدف |');
  lines.push('| --- | --- | --- | --- |');
  brief.internalLinks.forEach((link) => {
    lines.push(
      `| ${escapeTableCell(link.targetPageType)} | ${escapeTableCell(link.anchorText)} | ${escapeTableCell(link.placementSection)} | ${escapeTableCell(link.reason)} |`
    );
  });
  lines.push('');

  // CTA
  lines.push('## ۸. پیشنهاد فراخوان به اقدام (CTA)');
  lines.push('');
  brief.ctas.forEach((cta) => {
    lines.push(`- **${cta.kindLabel}:** ${cta.copy}`);
    lines.push(`  - محل قرارگیری: ${cta.placement}`);
    lines.push(`  - نکته اجرایی: ${cta.microcopyTip}`);
  });
  lines.push('');

  // Checklist
  lines.push('## ۹. چک‌لیست سئو و ویرایش پیش از انتشار');
  lines.push('');
  brief.checklist.forEach((item) => {
    const check = item.checked ? 'x' : ' ';
    lines.push(`- [${check}] (${item.categoryLabel}) ${item.label}`);
  });
  lines.push('');

  // Warnings
  lines.push('## ۱۰. هشدار درباره ادعاهای نیازمند منبع');
  lines.push('');
  brief.warnings.forEach((warning) => {
    lines.push(`- **[${SEVERITY_LABEL[warning.severity]}] ${warning.title}:** ${warning.description}`);
    if (warning.matchedTerms.length > 0) {
      lines.push(`  - نشانه‌های دیده‌شده: ${warning.matchedTerms.join('، ')}`);
    }
    lines.push(`  - اقدام پیشنهادی: ${warning.action}`);
  });
  lines.push('');

  // Footer
  lines.push('---');
  lines.push(`*اسکیماهای پیشنهادی:* ${brief.suggestedSchemas.join(', ')}`);
  lines.push('*ساخته‌شده با Content Brief Generator (Rule-based, Local-first, No API Key).*');
  lines.push('');

  return lines.join('\n');
}

export function briefToJson(brief: ContentBrief): string {
  return JSON.stringify(
    {
      schemaVersion: brief.schemaVersion,
      ruleBasedOnly: brief.ruleBasedOnly,
      disclaimer: brief.disclaimer,
      generatedAt: brief.generatedAt,
      updatedAt: brief.updatedAt,
      input: brief.input,
      intent: brief.intent,
      metadata: brief.metadata,
      outline: brief.outline,
      faqs: brief.faqs,
      eeat: brief.eeat,
      internalLinks: brief.internalLinks,
      ctas: brief.ctas,
      checklist: brief.checklist,
      warnings: brief.warnings,
      suggestedSchemas: brief.suggestedSchemas,
      editedSections: brief.editedSections,
    },
    null,
    2
  );
}

export function buildExportFilename(
  primaryKeyword: string,
  extension: 'md' | 'json'
): string {
  const slug = slugifyFilename(primaryKeyword, 'content-brief');
  return `${slug}-brief.${extension}`;
}
