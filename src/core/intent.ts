import { containsPhrase } from './normalize';
import {
  type BriefInput,
  CONFIDENCE_LABELS,
  type ConfidenceLevel,
  type ContentGoal,
  type ContentType,
  INTENT_LABELS,
  type IntentSignal,
  type SearchIntentResult,
  type SearchIntentType,
} from './types';

interface IntentRule {
  terms: readonly string[];
  intent: SearchIntentType;
  weight: number;
}

const KEYWORD_RULES: readonly IntentRule[] = [
  // Transactional signals (action to buy, order, hire, subscribe, download)
  {
    intent: 'transactional',
    weight: 4,
    terms: [
      'خرید',
      'قیمت',
      'سفارش',
      'فروش',
      'فروشگاه',
      'تعرفه',
      'هزینه',
      'رزرو',
      'کرایه',
      'اجاره',
      'دانلود',
      'اشتراک',
      'ثبت نام',
      'تخفیف',
      'ارزان',
      'استعلام قیمت',
      'مشاوره',
      'درخواست دمو',
      'buy',
      'price',
      'pricing',
      'order',
      'shop',
      'discount',
      'download',
      'subscribe',
      'free trial',
      'demo',
    ],
  },
  // Commercial investigation signals (comparing, evaluating options before purchase)
  {
    intent: 'commercial',
    weight: 3.5,
    terms: [
      'بهترین',
      'راهنمای خرید',
      'مقایسه',
      'تفاوت',
      'فرق',
      'در برابر',
      'مقابل',
      'بررسی',
      'نقد',
      'ارزش خرید',
      'مزایا و معایب',
      'کدام',
      'کدوم',
      'پیشنهاد',
      'پرفروش',
      'مناسب ترین',
      'معرفی',
      'رده بندی',
      'لیست',
      'یا',
      'vs',
      'versus',
      'best',
      'review',
      'compare',
      'comparison',
      'alternative',
      'top',
    ],
  },
  // Informational signals (learning, understanding, step-by-step)
  {
    intent: 'informational',
    weight: 3.5,
    terms: [
      'آموزش',
      'چگونه',
      'چطور',
      'چیست',
      'یعنی چه',
      'راهنما',
      'روش',
      'نحوه',
      'طرز',
      'مراحل',
      'علت',
      'دلیل',
      'چرا',
      'فواید',
      'مزایا',
      'عوارض',
      'نکات',
      'ترفند',
      'اصول',
      'تعریف',
      'معنی',
      'مثال',
      'نمونه',
      'قالب',
      'چک لیست',
      'ایده',
      'سوالات',
      'how to',
      'what is',
      'guide',
      'tutorial',
      'tips',
      'checklist',
      'why',
      'meaning',
      'example',
    ],
  },
  // Navigational signals (brand destination, login, official portal)
  {
    intent: 'navigational',
    weight: 4,
    terms: [
      'ورود',
      'لاگین',
      'پنل',
      'حساب کاربری',
      'سایت رسمی',
      'پشتیبانی',
      'تماس با',
      'آدرس',
      'شعبه',
      'اپلیکیشن',
      'login',
      'sign in',
      'dashboard',
      'official site',
      'contact',
      'support',
    ],
  },
];

const CONTENT_TYPE_PRIORS: Record<ContentType, { intent: SearchIntentType; weight: number; label: string }> = {
  guide: { intent: 'informational', weight: 2, label: 'نوع محتوا: مقاله آموزشی' },
  product: { intent: 'transactional', weight: 2, label: 'نوع محتوا: صفحه محصول' },
  category: { intent: 'transactional', weight: 1.5, label: 'نوع محتوا: صفحه دسته‌بندی' },
  comparison: { intent: 'commercial', weight: 2.5, label: 'نوع محتوا: مقایسه' },
  'buying-guide': { intent: 'commercial', weight: 2.5, label: 'نوع محتوا: راهنمای خرید' },
  landing: { intent: 'transactional', weight: 2, label: 'نوع محتوا: صفحه فرود (لندینگ)' },
};

const GOAL_PRIORS: Record<ContentGoal, { intent: SearchIntentType; weight: number; label: string }> = {
  educate: { intent: 'informational', weight: 1, label: 'هدف محتوا: آموزش' },
  sell: { intent: 'transactional', weight: 1, label: 'هدف محتوا: فروش' },
  lead: { intent: 'transactional', weight: 1, label: 'هدف محتوا: جذب لید' },
  awareness: { intent: 'informational', weight: 0.5, label: 'هدف محتوا: آگاهی از برند' },
};

const INTENT_EXPLANATIONS: Record<SearchIntentType, { summary: string; expectation: string }> = {
  informational: {
    summary:
      'کاربر احتمالاً به‌دنبال یادگیری، درک مفهوم یا یافتن راهکار عملی برای یک مسئله است و هنوز الزاماً آماده خرید نیست.',
    expectation:
      'پاسخ شفاف در پاراگراف‌های ابتدایی، تیتربندی منطقی، مثال واقعی، مراحل اجرایی و لینک طبیعی به مطالب تکمیلی یا راهکارها.',
  },
  commercial: {
    summary:
      'کاربر در مرحله ارزیابی گزینه‌ها قبل از تصمیم نهایی است؛ می‌خواهد معیارهای انتخاب، مزایا، محدودیت‌ها و تفاوت‌ها را مقایسه کند.',
    expectation:
      'جدول مقایسه شفاف، معیارهای قابل سنجش، بررسی نقاط قوت و ضعف هر گزینه و جمع‌بندی بر اساس سناریوی استفاده مخاطب.',
  },
  transactional: {
    summary:
      'کاربر احتمالاً به تصمیم اقدام یا خرید نزدیک است و به‌دنبال مشخصات دقیق، شرایط دریافت/خرید، اعتمادسازی و مسیر کوتاه برای اقدام است.',
    expectation:
      'ارزش پیشنهادی واضح، شفافیت درباره شرایط/قیمت/گارانتی (بدون عدد ساختگی)، پاسخ به تردیدهای خرید و CTA مشخص.',
  },
  navigational: {
    summary:
      'کاربر احتمالاً قصد دارد به یک صفحه، برند، سرویس یا پنل مشخص برسد و به‌دنبال مسیر مستقیم و معتبر است.',
    expectation:
      'دسترسی فوری به مقصد اصلی، اطلاعات هویتی و راه‌های ارتباطی معتبر، بدون مقدمه‌چینی طولانی.',
  },
};

function detectMismatch(
  keywordOnlyPrimary: SearchIntentType | null,
  contentType: ContentType
): string | undefined {
  if (!keywordOnlyPrimary) {
    return undefined;
  }

  if (keywordOnlyPrimary === 'transactional' && contentType === 'guide') {
    return 'کلمه کلیدی اصلی بیشتر نشانه قصد تراکنشی (خرید/سفارش/قیمت) دارد، اما نوع محتوا «مقاله آموزشی» انتخاب شده است. بررسی کنید آیا بهتر است این موضوع به صفحه محصول/دسته‌بندی یا راهنمای خرید منتقل شود.';
  }

  if (keywordOnlyPrimary === 'informational' && (contentType === 'product' || contentType === 'category')) {
    return 'کلمه کلیدی اصلی بیشتر نشانه قصد اطلاعاتی (آموزش/تعریف/روش) دارد، اما نوع محتوا صفحه محصول یا دسته‌بندی است. معمولاً مقالات آموزشی یا راهنما برای این نوع جست‌وجو هم‌خوانی بیشتری دارند.';
  }

  if (keywordOnlyPrimary === 'commercial' && contentType === 'product') {
    return 'کلمه کلیدی اصلی نشانه مقایسه یا بررسی تجاری دارد، اما قالب «صفحه محصول» انتخاب شده است. صفحه مقایسه یا راهنمای خرید ممکن است نیاز کاربر را کامل‌تر پوشش دهد.';
  }

  return undefined;
}

export function classifySearchIntent(input: BriefInput): SearchIntentResult {
  const scores: Record<SearchIntentType, number> = {
    informational: 0,
    commercial: 0,
    transactional: 0,
    navigational: 0,
  };

  const keywordOnlyScores: Record<SearchIntentType, number> = {
    informational: 0,
    commercial: 0,
    transactional: 0,
    navigational: 0,
  };

  const matchedSignals: IntentSignal[] = [];

  // 1. Primary keyword matches (highest weight)
  for (const rule of KEYWORD_RULES) {
    for (const term of rule.terms) {
      // Avoid triggering "یا" inside unrelated phrases unless it's clearly a standalone word
      if (term === 'یا' && input.primaryKeyword.trim().split(/\s+/).length < 3) {
        continue;
      }
      if (containsPhrase(input.primaryKeyword, term)) {
        scores[rule.intent] += rule.weight;
        keywordOnlyScores[rule.intent] += rule.weight;
        matchedSignals.push({
          source: 'primary-keyword',
          term,
          intent: rule.intent,
          weight: rule.weight,
        });
      }
    }
  }

  // 2. Brand name in primary keyword nudges navigational slightly
  if (input.brandName.trim() && containsPhrase(input.primaryKeyword, input.brandName)) {
    scores.navigational += 2;
    keywordOnlyScores.navigational += 2;
    matchedSignals.push({
      source: 'brand',
      term: input.brandName.trim(),
      intent: 'navigational',
      weight: 2,
    });
  }

  // 3. Secondary keyword matches (lower weight, capped per intent so long lists don't drown primary)
  const secondaryMatchesPerIntent: Record<SearchIntentType, number> = {
    informational: 0,
    commercial: 0,
    transactional: 0,
    navigational: 0,
  };

  for (const secKeyword of input.secondaryKeywords) {
    for (const rule of KEYWORD_RULES) {
      for (const term of rule.terms) {
        if (term === 'یا') continue;
        if (containsPhrase(secKeyword, term) && secondaryMatchesPerIntent[rule.intent] < 3) {
          const w = 1;
          scores[rule.intent] += w;
          secondaryMatchesPerIntent[rule.intent] += 1;
          matchedSignals.push({
            source: 'secondary-keyword',
            term: `${term} (در «${secKeyword}»)`,
            intent: rule.intent,
            weight: w,
          });
        }
      }
    }
  }

  // 4. Structural priors from content type & goal
  const typePrior = CONTENT_TYPE_PRIORS[input.contentType];
  scores[typePrior.intent] += typePrior.weight;
  matchedSignals.push({
    source: 'content-type',
    term: typePrior.label,
    intent: typePrior.intent,
    weight: typePrior.weight,
  });

  const goalPrior = GOAL_PRIORS[input.goal];
  scores[goalPrior.intent] += goalPrior.weight;
  matchedSignals.push({
    source: 'goal',
    term: goalPrior.label,
    intent: goalPrior.intent,
    weight: goalPrior.weight,
  });

  // Sort intents by score deterministically
  const order: SearchIntentType[] = [
    'commercial',
    'transactional',
    'informational',
    'navigational',
  ];
  const ranked = [...order].sort((a, b) => scores[b] - scores[a]);
  const primary = ranked[0];
  const runnerUp = ranked[1];
  const primaryScore = scores[primary];
  const runnerUpScore = scores[runnerUp];

  const hasSecondary = runnerUpScore >= 2.5 && runnerUpScore >= primaryScore * 0.55;
  const secondary = hasSecondary ? runnerUp : undefined;

  // Determine keyword-only dominant signal for mismatch detection
  const kwRanked = [...order].sort((a, b) => keywordOnlyScores[b] - keywordOnlyScores[a]);
  const topKwScore = keywordOnlyScores[kwRanked[0]];
  const secondKwScore = keywordOnlyScores[kwRanked[1]];
  const keywordOnlyPrimary =
    topKwScore >= 3.5 && topKwScore > secondKwScore ? kwRanked[0] : null;

  const gap = primaryScore - runnerUpScore;
  let confidence: ConfidenceLevel;
  if (topKwScore >= 3.5 && gap >= 2.5) {
    confidence = 'high';
  } else if (primaryScore >= 3.5 && gap >= 1) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }

  const baseInfo = INTENT_EXPLANATIONS[primary];
  const explanation = secondary
    ? `${baseInfo.summary} در کنار آن، نشانه‌هایی از قصد «${INTENT_LABELS[secondary]}» هم دیده می‌شود؛ بنابراین صفحه بهتر است هر دو انتظار کاربر را متعادل پوشش دهد.`
    : baseInfo.summary;

  const mismatchWarning = detectMismatch(keywordOnlyPrimary, input.contentType);

  return {
    primary,
    ...(secondary ? { secondary } : {}),
    primaryLabel: INTENT_LABELS[primary],
    ...(secondary ? { secondaryLabel: INTENT_LABELS[secondary] } : {}),
    confidence,
    confidenceLabel: CONFIDENCE_LABELS[confidence],
    scores,
    explanation,
    readerExpectation: baseInfo.expectation,
    ...(mismatchWarning ? { mismatchWarning } : {}),
    matchedSignals,
    isHeuristicOnly: true,
  };
}
