export type ContentType =
  | 'guide'
  | 'product'
  | 'category'
  | 'comparison'
  | 'buying-guide'
  | 'landing';

export type ContentGoal = 'educate' | 'sell' | 'lead' | 'awareness';

export type SearchIntentType =
  | 'informational'
  | 'commercial'
  | 'transactional'
  | 'navigational';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type LengthStatus = 'too-short' | 'ideal' | 'acceptable' | 'too-long';

export type EeatCategory =
  | 'experience'
  | 'expertise'
  | 'authoritativeness'
  | 'trustworthiness';

export type ChecklistCategory =
  | 'seo'
  | 'editorial'
  | 'eeat'
  | 'brand'
  | 'technical';

export type WarningSeverity = 'high' | 'medium' | 'info';

export type WarningCategory =
  | 'ymyl'
  | 'superlative'
  | 'numeric'
  | 'comparison'
  | 'brand-conflict'
  | 'pricing-time'
  | 'editorial';

export interface BriefInput {
  primaryKeyword: string;
  secondaryKeywords: string[];
  contentType: ContentType;
  targetAudience: string;
  goal: ContentGoal;
  tone: string;
  targetWordCount: number;
  brandName: string;
  mandatoryPoints: string[];
  forbiddenPoints: string[];
}

export interface IntentSignal {
  source: 'primary-keyword' | 'secondary-keyword' | 'content-type' | 'goal' | 'brand';
  term: string;
  intent: SearchIntentType;
  weight: number;
}

export interface SearchIntentResult {
  primary: SearchIntentType;
  secondary?: SearchIntentType;
  primaryLabel: string;
  secondaryLabel?: string;
  confidence: ConfidenceLevel;
  confidenceLabel: string;
  scores: Record<SearchIntentType, number>;
  explanation: string;
  readerExpectation: string;
  mismatchWarning?: string;
  matchedSignals: IntentSignal[];
  isHeuristicOnly: true;
}

export interface SeoOption {
  id: string;
  angle: string;
  text: string;
  charCount: number;
  status: LengthStatus;
  statusNote: string;
}

export interface OutlineSubsection {
  id: string;
  title: string;
  note: string;
}

export interface OutlineSection {
  id: string;
  heading: string;
  purpose: string;
  targetWords: number;
  assignedKeywords: string[];
  subsections: OutlineSubsection[];
}

export interface OutlineResult {
  h1: string;
  sections: OutlineSection[];
  totalWords: number;
  comparisonSubjects?: [string, string];
}

export interface FaqItem {
  id: string;
  question: string;
  answerHint: string;
}

export interface EeatItem {
  id: string;
  category: EeatCategory;
  categoryLabel: string;
  recommendation: string;
  evidenceExample: string;
  completed: boolean;
}

export interface InternalLinkItem {
  id: string;
  targetPageType: string;
  anchorText: string;
  placementSection: string;
  reason: string;
}

export interface CtaItem {
  id: string;
  kind: 'primary' | 'secondary';
  kindLabel: string;
  copy: string;
  placement: string;
  microcopyTip: string;
}

export interface ChecklistItem {
  id: string;
  category: ChecklistCategory;
  categoryLabel: string;
  label: string;
  checked: boolean;
  isCustom?: boolean;
}

export interface ClaimWarning {
  id: string;
  category: WarningCategory;
  severity: WarningSeverity;
  title: string;
  description: string;
  matchedTerms: string[];
  action: string;
}

export interface BriefMetadataState {
  titles: SeoOption[];
  selectedTitleId: string;
  metaDescriptions: SeoOption[];
  selectedMetaId: string;
}

export interface ContentBrief {
  schemaVersion: '1.0.0';
  id: string;
  generatedAt: string;
  updatedAt: string;
  ruleBasedOnly: true;
  disclaimer: string;
  input: BriefInput;
  intent: SearchIntentResult;
  metadata: BriefMetadataState;
  outline: OutlineResult;
  faqs: FaqItem[];
  eeat: EeatItem[];
  internalLinks: InternalLinkItem[];
  ctas: CtaItem[];
  checklist: ChecklistItem[];
  warnings: ClaimWarning[];
  suggestedSchemas: string[];
  editedSections: string[];
}

export interface SavedDraft {
  id: string;
  title: string;
  savedAt: string;
  brief: ContentBrief;
}

export interface BriefTemplate {
  id: string;
  industry: string;
  title: string;
  description: string;
  badge?: string;
  input: BriefInput;
}

export interface ContentTypeMeta {
  value: ContentType;
  label: string;
  shortLabel: string;
  description: string;
  defaultWordCount: number;
  wordCountRange: [number, number];
  suggestedSchemas: string[];
}

export interface ContentGoalMeta {
  value: ContentGoal;
  label: string;
  description: string;
}

export const CONTENT_TYPES: readonly ContentTypeMeta[] = [
  {
    value: 'guide',
    label: 'مقاله آموزشی',
    shortLabel: 'آموزشی',
    description: 'آموزش گام‌به‌گام، رفع ابهام و ایجاد اعتماد تخصصی',
    defaultWordCount: 1600,
    wordCountRange: [800, 3500],
    suggestedSchemas: ['Article', 'FAQPage', 'BreadcrumbList'],
  },
  {
    value: 'product',
    label: 'صفحه محصول',
    shortLabel: 'محصول',
    description: 'معرفی دقیق مشخصات، مزایای واقعی و تبدیل خریدار',
    defaultWordCount: 900,
    wordCountRange: [400, 1800],
    suggestedSchemas: ['Product', 'FAQPage', 'BreadcrumbList'],
  },
  {
    value: 'category',
    label: 'صفحه دسته‌بندی',
    shortLabel: 'دسته‌بندی',
    description: 'راهنمایی کوتاه و مفید در کنار لیست محصولات بدون شلوغی',
    defaultWordCount: 800,
    wordCountRange: [350, 1600],
    suggestedSchemas: ['CollectionPage', 'ItemList', 'BreadcrumbList'],
  },
  {
    value: 'comparison',
    label: 'مقایسه',
    shortLabel: 'مقایسه',
    description: 'بررسی بی‌طرفانه تفاوت‌ها و کمک به تصمیم‌گیری آگاهانه',
    defaultWordCount: 1500,
    wordCountRange: [900, 3000],
    suggestedSchemas: ['Article', 'FAQPage', 'BreadcrumbList'],
  },
  {
    value: 'buying-guide',
    label: 'راهنمای خرید',
    shortLabel: 'راهنمای خرید',
    description: 'معیارهای انتخاب، خطاهای رایج و پیشنهاد متناسب با نیاز',
    defaultWordCount: 1800,
    wordCountRange: [1000, 3600],
    suggestedSchemas: ['Article', 'FAQPage', 'ItemList'],
  },
  {
    value: 'landing',
    label: 'صفحه فرود (لندینگ)',
    shortLabel: 'لندینگ',
    description: 'ارزش پیشنهادی شفاف، رفع تردید و هدایت مستقیم به اقدام',
    defaultWordCount: 1000,
    wordCountRange: [500, 2200],
    suggestedSchemas: ['WebPage', 'Service', 'FAQPage'],
  },
] as const;

export const CONTENT_GOALS: readonly ContentGoalMeta[] = [
  {
    value: 'educate',
    label: 'آموزش',
    description: 'پاسخ کامل به سؤال مخاطب و تثبیت جایگاه تخصصی',
  },
  {
    value: 'sell',
    label: 'فروش',
    description: 'تسهیل تصمیم خرید با شفافیت درباره قیمت، ویژگی و گارانتی',
  },
  {
    value: 'lead',
    label: 'جذب لید',
    description: 'ترغیب به دریافت مشاوره، دمو، فایل رایگان یا ثبت شماره تماس',
  },
  {
    value: 'awareness',
    label: 'آگاهی از برند',
    description: 'آشنا کردن مخاطب تازه با رویکرد، تجربه و تفاوت برند',
  },
] as const;

export const TONE_PRESETS: readonly string[] = [
  'حرفه‌ای و صمیمی',
  'آموزشی و ساده',
  'تخصصی و تحلیلی',
  'متقاعدکننده و تجاری',
  'بی‌طرفانه و شفاف',
  'رسمی و سازمانی',
];

export const WORD_COUNT_PRESETS: readonly number[] = [600, 900, 1200, 1600, 2200, 3000];

export const CONTENT_TYPE_MAP: Record<ContentType, ContentTypeMeta> = Object.fromEntries(
  CONTENT_TYPES.map((item) => [item.value, item])
) as Record<ContentType, ContentTypeMeta>;

export const CONTENT_GOAL_MAP: Record<ContentGoal, ContentGoalMeta> = Object.fromEntries(
  CONTENT_GOALS.map((item) => [item.value, item])
) as Record<ContentGoal, ContentGoalMeta>;

export const INTENT_LABELS: Record<SearchIntentType, string> = {
  informational: 'اطلاعاتی (Informational)',
  commercial: 'بررسی تجاری (Commercial Investigation)',
  transactional: 'تراکنشی (Transactional)',
  navigational: 'ناوبری / برندی (Navigational)',
};

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  high: 'شفافیت بالا',
  medium: 'شفافیت متوسط',
  low: 'شفافیت پایین (نیازمند بررسی دستی)',
};

export const EEAT_LABELS: Record<EeatCategory, string> = {
  experience: 'تجربه عملی (Experience)',
  expertise: 'تخصص (Expertise)',
  authoritativeness: 'اعتبار (Authoritativeness)',
  trustworthiness: 'اعتماد و شفافیت (Trustworthiness)',
};

export const CHECKLIST_LABELS: Record<ChecklistCategory, string> = {
  seo: 'سئوی درون‌صفحه',
  editorial: 'ویرایش و خوانایی فارسی',
  eeat: 'اعتبار و E-E-A-T',
  brand: 'الزامات برند',
  technical: 'فنی و اسکیما',
};

export const BRIEF_DISCLAIMER =
  'این بریف با یک موتور قاعده‌مند (Rule-based) و به‌صورت کاملاً محلی ساخته شده است. داده‌هایی مانند حجم جست‌وجو، سختی کلمه کلیدی، رقبا یا رتبه گوگل در این نسخه اندازه‌گیری نمی‌شوند و همه پیشنهادها باید پیش از انتشار توسط متخصص سئو و نویسنده بازبینی شوند.';
