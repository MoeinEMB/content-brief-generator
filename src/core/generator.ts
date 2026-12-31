import {
  generateChecklist,
  generateClaimWarnings,
  generateCtas,
  generateEeatItems,
  generateFaqs,
  generateInternalLinks,
} from './guidance';
import { classifySearchIntent } from './intent';
import { generateMetadata } from './metadata';
import { cleanDisplayText, dedupeKeywords, slugifyFilename } from './normalize';
import { generateOutline } from './outline';
import {
  BRIEF_DISCLAIMER,
  type BriefInput,
  CONTENT_TYPE_MAP,
  type ContentBrief,
} from './types';

export function sanitizeBriefInput(raw: BriefInput): BriefInput {
  const primaryKeyword = cleanDisplayText(raw.primaryKeyword);
  const meta = CONTENT_TYPE_MAP[raw.contentType] ?? CONTENT_TYPE_MAP.guide;
  const clampedWords = Number.isFinite(raw.targetWordCount)
    ? Math.min(5000, Math.max(300, Math.round(raw.targetWordCount)))
    : meta.defaultWordCount;

  return {
    primaryKeyword,
    secondaryKeywords: dedupeKeywords(raw.secondaryKeywords, primaryKeyword),
    contentType: meta.value,
    targetAudience: cleanDisplayText(raw.targetAudience) || 'مخاطبان عمومی علاقه‌مند به موضوع',
    goal: raw.goal,
    tone: cleanDisplayText(raw.tone) || 'حرفه‌ای و صمیمی',
    targetWordCount: clampedWords,
    brandName: cleanDisplayText(raw.brandName),
    mandatoryPoints: raw.mandatoryPoints.map(cleanDisplayText).filter(Boolean),
    forbiddenPoints: raw.forbiddenPoints.map(cleanDisplayText).filter(Boolean),
  };
}

export function generateContentBrief(
  rawInput: BriefInput,
  now: Date = new Date()
): ContentBrief {
  const input = sanitizeBriefInput(rawInput);
  if (!input.primaryKeyword) {
    throw new Error('Primary keyword is required to generate a content brief.');
  }

  const intent = classifySearchIntent(input);
  const metadata = generateMetadata(input, intent);
  const outline = generateOutline(input);
  const faqs = generateFaqs(input, intent);
  const eeat = generateEeatItems(input);
  const internalLinks = generateInternalLinks(input, outline);
  const ctas = generateCtas(input, outline);
  const suggestedSchemas = [...CONTENT_TYPE_MAP[input.contentType].suggestedSchemas];
  const checklist = generateChecklist(input, suggestedSchemas);
  const warnings = generateClaimWarnings(input);

  const timestamp = now.toISOString();
  const slug = slugifyFilename(input.primaryKeyword, 'brief');

  return {
    schemaVersion: '1.0.0',
    id: `brief-${slug}-${timestamp.slice(0, 10)}`,
    generatedAt: timestamp,
    updatedAt: timestamp,
    ruleBasedOnly: true,
    disclaimer: BRIEF_DISCLAIMER,
    input,
    intent,
    metadata,
    outline,
    faqs,
    eeat,
    internalLinks,
    ctas,
    checklist,
    warnings,
    suggestedSchemas,
    editedSections: [],
  };
}
