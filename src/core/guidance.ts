import { cleanDisplayText, containsPhrase, extractComparisonSubjects } from './normalize';
import {
  type BriefInput,
  CHECKLIST_LABELS,
  type ChecklistItem,
  type ClaimWarning,
  type CtaItem,
  EEAT_LABELS,
  type EeatItem,
  type FaqItem,
  type InternalLinkItem,
  type OutlineResult,
  type SearchIntentResult,
} from './types';

const YMYL_HEALTH_TERMS = [
  'مکمل',
  'دارو',
  'درمان',
  'بیماری',
  'پزشکی',
  'سلامت',
  'رژیم',
  'بارداری',
  'قرص',
  'ویتامین',
  'منیزیم',
  'عوارض',
  'دوز مصرف',
  'کالری',
  'روانشناسی',
  'افسردگی',
];

const YMYL_FINANCE_LEGAL_TERMS = [
  'مالیات',
  'اظهارنامه',
  'حقوقی',
  'وکیل',
  'قرارداد',
  'سرمایه گذاری',
  'بورس',
  'ارز دیجیتال',
  'رمزارز',
  'بیمه',
  'وام',
  'سود',
  'چک',
  'قانون',
  'مجوز',
  'تاسیس شرکت',
  'جریمه',
];

const SUPERLATIVE_TERMS = [
  'بهترین',
  'تضمینی',
  'قطعی',
  'شماره یک',
  'بی رقیب',
  'ارزان ترین',
  'سریع ترین',
  'پرفروش ترین',
  'قوی ترین',
  'کامل ترین',
  'بدون عوارض',
  '۱۰۰ درصد',
  '100 درصد',
  '100%',
  'صد درصد',
  'همیشه',
  'هرگز',
  'معجزه',
  'فوری',
  'درمان قطعی',
];

const PRICE_TIME_TERMS = [
  'قیمت',
  'تومان',
  'ریال',
  'دلار',
  'میلیون',
  'درصد',
  'تخفیف',
  'تعرفه',
  'هزینه',
  'بودجه',
  'امسال',
  'جدیدترین',
];

function findMatchedTerms(texts: string[], dictionary: readonly string[]): string[] {
  const joined = texts.join(' | ');
  const found: string[] = [];
  for (const term of dictionary) {
    if (containsPhrase(joined, term) || (term === '100%' && joined.includes('100%'))) {
      found.push(term);
    }
  }
  return found;
}

export function detectYmylCategories(input: BriefInput): Array<'health' | 'finance-legal'> {
  const corpus = [
    input.primaryKeyword,
    ...input.secondaryKeywords,
    ...input.mandatoryPoints,
    input.targetAudience,
  ];
  const categories: Array<'health' | 'finance-legal'> = [];
  if (findMatchedTerms(corpus, YMYL_HEALTH_TERMS).length > 0) {
    categories.push('health');
  }
  if (findMatchedTerms(corpus, YMYL_FINANCE_LEGAL_TERMS).length > 0) {
    categories.push('finance-legal');
  }
  return categories;
}

export function generateFaqs(input: BriefInput, intent: SearchIntentResult): FaqItem[] {
  const kw = cleanDisplayText(input.primaryKeyword);
  const audience = cleanDisplayText(input.targetAudience) || 'مخاطبان';
  const subjects = extractComparisonSubjects(kw);
  const secondary = input.secondaryKeywords.slice(0, 2);

  const items: FaqItem[] = [];

  switch (input.contentType) {
    case 'guide':
      items.push(
        {
          id: 'faq-1',
          question: `${kw} برای شروع از چه گامی باید آغاز شود؟`,
          answerHint: 'پاسخ کوتاه و عملی در ۲ تا ۳ جمله، همراه با اشاره به اولین خروجی قابل سنجش.',
        },
        {
          id: 'faq-2',
          question: `رایج‌ترین اشتباه ${audience} در ${kw} چیست؟`,
          answerHint: 'روی ۱ تا ۲ خطای ملموس تمرکز کنید و راه‌حل پیشگیری را بنویسید.',
        },
        {
          id: 'faq-3',
          question: `آیا برای اجرای ${kw} حتماً به ابزار یا هزینه خاصی نیاز است؟`,
          answerHint: 'تفاوت بین شروع رایگان/ساده و گزینه‌های حرفه‌ای‌تر را بدون عددسازی توضیح دهید.',
        }
      );
      break;
    case 'product':
      items.push(
        {
          id: 'faq-1',
          question: `${kw} دقیقاً برای چه نوع استفاده و چه مخاطبی مناسب‌تر است؟`,
          answerHint: 'سناریوی ایده‌آل و همچنین محدودیتی که خریدار باید بداند را شفاف بیان کنید.',
        },
        {
          id: 'faq-2',
          question: `شرایط گارانتی، اصالت و بازگشت ${kw} چیست؟`,
          answerHint: 'صرفاً شرایط واقعی و جاری فروشگاه/برند را درج کنید.',
        },
        {
          id: 'faq-3',
          question: `تفاوت ${kw} با مدل‌های مشابه در این رده چیست؟`,
          answerHint: '۲ تا ۳ ویژگی فنی تأییدشده را مقایسه کنید.',
        }
      );
      break;
    case 'category':
      items.push(
        {
          id: 'faq-1',
          question: `هنگام انتخاب از میان انواع ${kw} کدام معیار مهم‌تر است؟`,
          answerHint: 'پاسخ را به نیاز واقعی مخاطب گره بزنید (مثلاً مصرف خانگی در برابر حرفه‌ای).',
        },
        {
          id: 'faq-2',
          question: `چه عواملی باعث تفاوت قیمت در محصولات دسته ${kw} می‌شوند؟`,
          answerHint: 'بدون اعلام قیمت ثابت، عوامل مؤثر مثل کیفیت ساخت، گارانتی و امکانات را توضیح دهید.',
        },
        {
          id: 'faq-3',
          question: `چطور از اصالت و پشتیبانی ${kw} مطمئن شویم؟`,
          answerHint: 'به نشانه‌ها یا خدمات معتبر فروشگاه اشاره کنید.',
        }
      );
      break;
    case 'comparison':
      if (subjects) {
        const [a, b] = subjects;
        items.push(
          {
            id: 'faq-1',
            question: `تفاوت اصلی ${a} و ${b} در یک نگاه چیست؟`,
            answerHint: 'یک تفاوت کلیدی و قابل درک را در دو جمله خلاصه کنید.',
          },
          {
            id: 'faq-2',
            question: `${a} برای چه کسانی انتخاب مناسب‌تری نسبت به ${b} است؟`,
            answerHint: 'بر اساس شرایط استفاده و اولویت مخاطب پاسخ دهید، نه حکم مطلق.',
          },
          {
            id: 'faq-3',
            question: `آیا می‌توان از ${a} و ${b} به‌صورت هم‌زمان یا جایگزین یکدیگر استفاده کرد؟`,
            answerHint: 'اگر موضوع حساس (مثل سلامت یا مالی) است، حتماً لزوم مشورت با متخصص را قید کنید.',
          }
        );
      } else {
        items.push(
          {
            id: 'faq-1',
            question: `مهم‌ترین معیار برای مقایسه در ${kw} چیست؟`,
            answerHint: 'معیارهای قابل سنجش را مشخص کنید و بگویید چرا این معیارها انتخاب شده‌اند.',
          },
          {
            id: 'faq-2',
            question: `در چه شرایطی انتخاب گزینه اقتصادی‌تر در ${kw} منطقی است؟`,
            answerHint: 'مصالحه‌ها و محدودیت‌های گزینه ارزان‌تر را صادقانه توضیح دهید.',
          },
          {
            id: 'faq-3',
            question: `آیا نتیجه این مقایسه برای همه ${audience} یکسان است؟`,
            answerHint: 'توضیح دهید که انتخاب نهایی به اولویت و نیاز هر کاربر وابسته است.',
          }
        );
      }
      break;
    case 'buying-guide':
      items.push(
        {
          id: 'faq-1',
          question: `مهم‌ترین معیار در ${kw} که نباید نادیده گرفته شود چیست؟`,
          answerHint: 'یک تا دو معیار فنی اصلی را با زبان ساده توضیح دهید.',
        },
        {
          id: 'faq-2',
          question: `چه زمانی پرداخت هزینه بیشتر در ${kw} ارزش دارد؟`,
          answerHint: 'سناریوهایی را نام ببرید که ارتقا واقعاً تجربه کاربر را تغییر می‌دهد.',
        },
        {
          id: 'faq-3',
          question: `پیش از ثبت سفارش ${kw} چه مواردی را در صفحه محصول بررسی کنیم؟`,
          answerHint: 'مشخصات تأییدشده، گارانتی، سیاست بازگشت و نظرات مستند کاربران.',
        }
      );
      break;
    case 'landing':
    default:
      items.push(
        {
          id: 'faq-1',
          question: `پس از ثبت درخواست در صفحه ${kw} چه اتفاقی می‌افتد؟`,
          answerHint: 'گام بعدی، نحوه ارتباط و زمان پاسخ‌گویی واقعی تیم را شفاف بنویسید.',
        },
        {
          id: 'faq-2',
          question: `هزینه یا تعرفه ${kw} بر چه اساسی محاسبه می‌شود؟`,
          answerHint: 'عوامل تعیین‌کننده هزینه را بیان کنید؛ عدد دقیق فقط در صورت مصوب بودن درج شود.',
        },
        {
          id: 'faq-3',
          question: `این خدمت دقیقاً برای چه نوع ${audience} طراحی شده است؟`,
          answerHint: 'دامنه مناسب همکاری را روشن کنید تا لیدهای باکیفیت‌تر جذب شوند.',
        }
      );
      break;
  }

  // Turn top 1-2 secondary keywords into contextual FAQs if natural
  secondary.forEach((secKw, idx) => {
    items.push({
      id: `faq-sec-${idx + 1}`,
      question: `نقش «${secKw}» در موضوع ${kw} چیست؟`,
      answerHint: `پاسخ کوتاه و مستقیم با اشاره طبیعی به «${secKw}» و در صورت امکان لینک به صفحه/بخش مرتبط.`,
    });
  });

  if (intent.primary === 'commercial' || intent.primary === 'transactional') {
    items.push({
      id: 'faq-trust',
      question: 'اطلاعات این صفحه هر چند وقت یک‌بار بازبینی می‌شوند؟',
      answerHint: 'درج تاریخ آخرین بازبینی تحریری و نحوه راستی‌آزمایی مشخصات، اعتماد مخاطب را افزایش می‌دهد.',
    });
  }

  return items;
}

export function generateEeatItems(input: BriefInput): EeatItem[] {
  const ymyl = detectYmylCategories(input);
  const brand = cleanDisplayText(input.brandName) || 'برند شما';

  const items: EeatItem[] = [
    {
      id: 'eeat-exp-1',
      category: 'experience',
      categoryLabel: EEAT_LABELS.experience,
      recommendation:
        'یک مثال دست‌اول، اسکرین‌شات واقعی، عکس اختصاصی یا یادداشت از تجربه عملی تیم در این موضوع اضافه کنید.',
      evidenceExample:
        input.contentType === 'product' || input.contentType === 'buying-guide'
          ? 'تصویر واقعی محصول/تست، تجربه کاربری چندروزه یا پرسش‌های پرتکرار پشتیبانی مشتریان.'
          : 'تصویر مراحل اجرا، چک‌لیست استفاده‌شده در پروژه واقعی یا چالشی که هنگام پیاده‌سازی با آن روبه‌رو شدید.',
      completed: false,
    },
    {
      id: 'eeat-expert-1',
      category: 'expertise',
      categoryLabel: EEAT_LABELS.expertise,
      recommendation:
        'نام نویسنده و یک بیوگرافی کوتاه و واقعی مرتبط با موضوع درج کنید تا مشخص شود مطلب توسط متخصص نوشته یا بازبینی شده است.',
      evidenceExample: 'نام کامل نویسنده/بازبین، حوزه تخصص واقعی و لینک به صفحه پروفایل نویسنده.',
      completed: false,
    },
    {
      id: 'eeat-auth-1',
      category: 'authoritativeness',
      categoryLabel: EEAT_LABELS.authoritativeness,
      recommendation:
        'برای آمارها، استانداردها یا تعریف‌های تخصصی به منابع اولیه و معتبر (مستندات رسمی، پژوهش‌ها یا نهادهای مرجع) لینک بدهید.',
      evidenceExample: 'مستندات رسمی سازنده، مقاله مرجع دانشگاهی، آیین‌نامه یا گزارش رسمی دارای تاریخ انتشار.',
      completed: false,
    },
    {
      id: 'eeat-trust-1',
      category: 'trustworthiness',
      categoryLabel: EEAT_LABELS.trustworthiness,
      recommendation: `شفافیت ${brand} را حفظ کنید: تاریخ انتشار و آخرین به‌روزرسانی، محدودیت‌ها و عدم قطعیت‌ها را صریح بنویسید.`,
      evidenceExample: 'بخش «تاریخ آخرین بازبینی»، ذکر موارد خارج از پوشش و عدم استفاده از اغراق تبلیغاتی.',
      completed: false,
    },
  ];

  if (ymyl.includes('health')) {
    items.push({
      id: 'eeat-ymyl-health',
      category: 'expertise',
      categoryLabel: EEAT_LABELS.expertise,
      recommendation:
        'به دلیل ارتباط موضوع با سلامت (YMYL)، متن باید پیش از انتشار توسط کارشناس یا متخصص سلامت تأیید شود و دارای سلب مسئولیت پزشکی شفاف باشد.',
      evidenceExample: 'نام و نظام پزشکی/تخصص بازبین، لینک به منابع معتبر پزشکی و یادآوری جایگزین‌نبودن با مشاوره پزشک.',
      completed: false,
    });
  }

  if (ymyl.includes('finance-legal')) {
    items.push({
      id: 'eeat-ymyl-finance',
      category: 'trustworthiness',
      categoryLabel: EEAT_LABELS.trustworthiness,
      recommendation:
        'به دلیل حساسیت مالی یا حقوقی (YMYL)، به شماره/تاریخ بخشنامه یا قانون جاری استناد کنید و تاریخ انقضای محتمل مقررات را ذکر نمایید.',
      evidenceExample: 'لینک به متن رسمی قانون/سامانه مرتبط + یادآوری ضرورت بررسی شرایط اختصاصی هر شخص/شرکت توسط مشاور.',
      completed: false,
    });
  }

  return items;
}

export function generateInternalLinks(
  input: BriefInput,
  outline: OutlineResult
): InternalLinkItem[] {
  const kw = cleanDisplayText(input.primaryKeyword);
  const sections = outline.sections;
  const pickSection = (idx: number): string =>
    sections[Math.min(idx, Math.max(0, sections.length - 1))]?.heading ?? 'بدنه اصلی محتوا';

  const links: InternalLinkItem[] = [];

  if (input.contentType === 'guide' || input.contentType === 'buying-guide') {
    links.push(
      {
        id: 'link-1',
        targetPageType: 'صفحه دسته‌بندی یا راهکار مرتبط',
        anchorText: `انواع و مشخصات ${kw.replace(/^(آموزش|راهنمای خرید|چگونه)\s+/i, '').trim() || kw}`,
        placementSection: pickSection(2),
        reason: 'انتقال طبیعی کاربر آماده بررسی به صفحه تجاری اصلی بدون تبلیغ مستقیم.',
      },
      {
        id: 'link-2',
        targetPageType: 'مقاله مقایسه یا راهنمای انتخاب',
        anchorText: `مقایسه گزینه‌های مرتبط با ${kw}`,
        placementSection: pickSection(3),
        reason: 'تقویت خوشه موضوعی (Topic Cluster) و پاسخ به سؤال‌های مرحله بعد کاربر.',
      }
    );
  } else if (input.contentType === 'product' || input.contentType === 'category') {
    links.push(
      {
        id: 'link-1',
        targetPageType: 'راهنمای خرید یا مقاله آموزشی',
        anchorText: `راهنمای انتخاب ${kw}`,
        placementSection: pickSection(1),
        reason: 'کمک به کاربرانی که هنوز در مرحله تحقیق هستند بدون خروج از سایت.',
      },
      {
        id: 'link-2',
        targetPageType: 'صفحه مقایسه / دسته‌بندی مکمل',
        anchorText: `مقایسه مدل‌های ${kw}`,
        placementSection: pickSection(2),
        reason: 'کاهش تردید خریدار و توزیع اعتبار داخلی به صفحات مهم تجاری.',
      }
    );
  } else {
    links.push(
      {
        id: 'link-1',
        targetPageType: 'صفحه مرجع یا راهنمای جامع',
        anchorText: `آشنایی بیشتر با معیارهای ${kw}`,
        placementSection: pickSection(1),
        reason: 'فراهم کردن اطلاعات تکمیلی برای کاربرانی که پیش از تصمیم به عمق بیشتر نیاز دارند.',
      },
      {
        id: 'link-2',
        targetPageType: 'مطالعه موردی / صفحه درباره ما یا تماس',
        anchorText: 'مشاهده روند همکاری و نمونه‌کارهای تأییدشده',
        placementSection: pickSection(3),
        reason: 'تقویت اعتماد و هدایت کاربر به مرحله تبدیل.',
      }
    );
  }

  // Convert up to 2 secondary keywords into suggested spoke links
  input.secondaryKeywords.slice(0, 2).forEach((secKw, idx) => {
    const matchedSection = outline.sections.find((s) =>
      s.assignedKeywords.includes(secKw)
    );
    links.push({
      id: `link-sec-${idx + 1}`,
      targetPageType: 'صفحه/مقاله مرتبط با کلمه کلیدی فرعی',
      anchorText: secKw,
      placementSection: matchedSection?.heading ?? pickSection(idx + 1),
      reason: 'تقویت لینک‌سازی داخلی با Anchor Text طبیعی و مرتبط با خوشه موضوعی.',
    });
  });

  links.push({
    id: 'link-policy',
    targetPageType: 'صفحه اعتماد / پشتیبانی / سوالات متداول سایت',
    anchorText: input.brandName.trim()
      ? `سیاست شفافیت و پشتیبانی ${cleanDisplayText(input.brandName)}`
      : 'سیاست گارانتی، بازگشت یا پشتیبانی',
    placementSection: pickSection(sections.length - 1),
    reason: 'ایجاد سیگنال اعتماد در بخش پایانی نزدیک به CTA.',
  });

  return links;
}

export function generateCtas(input: BriefInput, outline: OutlineResult): CtaItem[] {
  const brand = cleanDisplayText(input.brandName);
  const lastSection =
    outline.sections[outline.sections.length - 1]?.heading ?? 'جمع‌بندی';

  let primaryCopy: string;
  let secondaryCopy: string;
  let microcopyTip: string;

  switch (input.goal) {
    case 'sell':
      primaryCopy = brand
        ? `مشاهده گزینه‌ها و بررسی شرایط خرید در ${brand}`
        : 'مشاهده مشخصات کامل و بررسی شرایط خرید';
      secondaryCopy = 'مقایسه سریع مدل‌ها پیش از ثبت سفارش';
      microcopyTip = 'کنار دکمه به یک اطمینان واقعی (مثل شرایط ارسال یا ضمانت اصالت) اشاره کنید.';
      break;
    case 'lead':
      primaryCopy = brand
        ? `درخواست مشاوره اولیه و ارزیابی از تیم ${brand}`
        : 'ثبت درخواست مشاوره و دریافت راهنمای متناسب با نیاز شما';
      secondaryCopy = 'دریافت چک‌لیست آماده بررسی اولیه';
      microcopyTip = 'شفاف بنویسید مشاوره چه زمانی و چگونه انجام می‌شود تا نرخ تکمیل فرم واقعی بماند.';
      break;
    case 'awareness':
      primaryCopy = brand
        ? `آشنایی با رویکرد و سایر راهنماهای تخصصی ${brand}`
        : 'مطالعه سایر راهنماهای کاربردی این مجموعه';
      secondaryCopy = 'ذخیره یا اشتراک‌گذاری این راهنما با همکاران';
      microcopyTip = 'از لحن فشاری و فروش تهاجمی در هدف آگاهی از برند پرهیز کنید.';
      break;
    case 'educate':
    default:
      primaryCopy = 'دانلود یا چاپ چک‌لیست اجرایی و مرور گام‌های بعدی';
      secondaryCopy = 'مطالعه مقاله تکمیلی یا مقایسه گزینه‌های مرتبط';
      microcopyTip = 'CTA آموزشی باید گام منطقی بعدی خواننده باشد، نه فروش ناگهانی.';
      break;
  }

  return [
    {
      id: 'cta-primary',
      kind: 'primary',
      kindLabel: 'CTA اصلی',
      copy: primaryCopy,
      placement: `بخش «${lastSection}» (به‌علاوه یک اشاره کوتاه در میان صفحه در صورت طولانی بودن متن)`,
      microcopyTip,
    },
    {
      id: 'cta-secondary',
      kind: 'secondary',
      kindLabel: 'CTA فرعی (کم‌اصطکاک)',
      copy: secondaryCopy,
      placement: 'پس از بخش معرفی یا کنار جدول مقایسه برای کاربرانی که هنوز آماده اقدام اصلی نیستند',
      microcopyTip: `لحن دکمه را هماهنگ با «${cleanDisplayText(input.tone) || 'لحن انتخابی'}» و کوتاه (ترجیحاً زیر ۷ کلمه) نگه دارید.`,
    },
  ];
}

export function generateChecklist(
  input: BriefInput,
  suggestedSchemas: string[]
): ChecklistItem[] {
  const items: ChecklistItem[] = [
    {
      id: 'chk-seo-1',
      category: 'seo',
      categoryLabel: CHECKLIST_LABELS.seo,
      label: 'کلمه کلیدی اصلی به‌صورت طبیعی در H1، Title، پاراگراف اول و دست‌کم یک H2 آمده باشد.',
      checked: false,
    },
    {
      id: 'chk-seo-2',
      category: 'seo',
      categoryLabel: CHECKLIST_LABELS.seo,
      label: 'کلمه‌های کلیدی فرعی بدون تکرار مصنوعی (Keyword Stuffing) در بخش‌های مرتبط توزیع شده باشند.',
      checked: false,
    },
    {
      id: 'chk-seo-3',
      category: 'seo',
      categoryLabel: CHECKLIST_LABELS.seo,
      label: 'آدرس صفحه (URL Slug) کوتاه، خوانا و منطبق با موضوع صفحه باشد.',
      checked: false,
    },
    {
      id: 'chk-seo-4',
      category: 'seo',
      categoryLabel: CHECKLIST_LABELS.seo,
      label: 'لینک‌های داخلی با Anchor Text توصیفی درج و از نبود لینک شکسته اطمینان حاصل شود.',
      checked: false,
    },
    {
      id: 'chk-edit-1',
      category: 'editorial',
      categoryLabel: CHECKLIST_LABELS.editorial,
      label: 'اصول نگارش فارسی (نیم‌فاصله، یکدستی «ی» و «ک» فارسی، علائم سجاوندی) ویراستاری شده باشد.',
      checked: false,
    },
    {
      id: 'chk-edit-2',
      category: 'editorial',
      categoryLabel: CHECKLIST_LABELS.editorial,
      label: 'پاراگراف‌ها کوتاه (۳ تا ۴ خط) و برای مطالعه روی موبایل خوش‌خوان باشند.',
      checked: false,
    },
    {
      id: 'chk-edit-3',
      category: 'editorial',
      categoryLabel: CHECKLIST_LABELS.editorial,
      label: 'برای تصاویر متن جایگزین (Alt Text) توصیفی و غیرتکراری نوشته شده باشد.',
      checked: false,
    },
    {
      id: 'chk-eeat-1',
      category: 'eeat',
      categoryLabel: CHECKLIST_LABELS.eeat,
      label: 'هر آمار، ادعای عددی یا مقایسه دارای منبع معتبر و تاریخ بررسی مشخص باشد.',
      checked: false,
    },
    {
      id: 'chk-eeat-2',
      category: 'eeat',
      categoryLabel: CHECKLIST_LABELS.eeat,
      label: 'نام نویسنده/بازبین و تاریخ آخرین به‌روزرسانی در صفحه نمایش داده شود.',
      checked: false,
    },
    {
      id: 'chk-tech-1',
      category: 'technical',
      categoryLabel: CHECKLIST_LABELS.technical,
      label: `اسکیماهای پیشنهادی (${suggestedSchemas.join('، ')}) بدون خطای ساختاریافته پیاده‌سازی شوند.`,
      checked: false,
    },
    {
      id: 'chk-tech-2',
      category: 'technical',
      categoryLabel: CHECKLIST_LABELS.technical,
      label: 'نمایش جداول، فهرست‌ها و CTA در صفحه‌نمایش موبایل تست شده باشد.',
      checked: false,
    },
  ];

  // Auto-generate brand rule checklist items from user mandatory & forbidden points
  input.mandatoryPoints.forEach((point, idx) => {
    items.push({
      id: `chk-brand-must-${idx + 1}`,
      category: 'brand',
      categoryLabel: CHECKLIST_LABELS.brand,
      label: `نکته اجباری رعایت شده باشد: «${point}»`,
      checked: false,
    });
  });

  input.forbiddenPoints.forEach((point, idx) => {
    items.push({
      id: `chk-brand-forbid-${idx + 1}`,
      category: 'brand',
      categoryLabel: CHECKLIST_LABELS.brand,
      label: `خط قرمز/نکته ممنوع رعایت شده باشد (عدم درج): «${point}»`,
      checked: false,
    });
  });

  return items;
}

export function generateClaimWarnings(input: BriefInput): ClaimWarning[] {
  const warnings: ClaimWarning[] = [];
  const corpus = [
    input.primaryKeyword,
    ...input.secondaryKeywords,
    ...input.mandatoryPoints,
  ];
  const ymyl = detectYmylCategories(input);

  if (ymyl.includes('health')) {
    warnings.push({
      id: 'warn-ymyl-health',
      category: 'ymyl',
      severity: 'high',
      title: 'حوزه حساس سلامت / پزشکی (YMYL)',
      description:
        'موضوع به سلامت، مکمل، دارو یا درمان مرتبط است. ادعاهای درمانی، دوز مصرف و عوارض جانبی بدون استناد به منابع معتبر پزشکی و بازبینی متخصص می‌تواند به اعتبار سایت و ایمنی مخاطب آسیب بزند.',
      matchedTerms: findMatchedTerms(corpus, YMYL_HEALTH_TERMS),
      action:
        'منابع اولیه پزشکی ذکر کنید، بازبینی تخصصی انجام دهید و یادآوری کنید که مطلب جایگزین مشاوره پزشک نیست.',
    });
  }

  if (ymyl.includes('finance-legal')) {
    warnings.push({
      id: 'warn-ymyl-finance',
      category: 'ymyl',
      severity: 'high',
      title: 'حوزه حساس مالی یا حقوقی (YMYL)',
      description:
        'قوانین مالیاتی، قراردادها، بیمه و مباحث سرمایه‌گذاری دائماً تغییر می‌کنند و تعمیم یک حکم بدون اشاره به تاریخ و شرایط خاص می‌تواند گمراه‌کننده باشد.',
      matchedTerms: findMatchedTerms(corpus, YMYL_FINANCE_LEGAL_TERMS),
      action:
        'تاریخ آخرین استعلام و نام/شماره مرجع رسمی را بیاورید و سلب مسئولیت مشاوره اختصاصی را اضافه کنید.',
    });
  }

  const matchedSuperlatives = findMatchedTerms(corpus, SUPERLATIVE_TERMS);
  if (matchedSuperlatives.length > 0) {
    warnings.push({
      id: 'warn-superlative',
      category: 'superlative',
      severity: 'high',
      title: 'ادعای مطلق یا اغراق‌آمیز نیازمند سند',
      description:
        'در کلمات کلیدی یا نکات اجباری، واژه‌های مطلق یا برتری‌جویانه دیده می‌شود. استفاده بی‌سند از این عبارات اعتماد مخاطب و ویراستار را کاهش می‌دهد.',
      matchedTerms: matchedSuperlatives,
      action:
        'هر ادعای برتری را با معیار شفاف محدود کنید (مثلاً «مناسب برای… بر اساس معیار…») یا به تست/منبع مستقل لینک بدهید.',
    });
  }

  const matchedPriceTime = findMatchedTerms(corpus, PRICE_TIME_TERMS);
  const hasDigits = /\d|[۰-۹]/.test(corpus.join(' '));
  if (matchedPriceTime.length > 0 || hasDigits) {
    warnings.push({
      id: 'warn-pricing-time',
      category: 'pricing-time',
      severity: 'medium',
      title: 'اطلاعات حساس به زمان، قیمت یا عدد',
      description:
        'ذکر قیمت، درصد، بودجه یا سال در متن می‌تواند خیلی زود قدیمی شود. هیچ عدد یا قیمتی نباید از حافظه یا حدس در مقاله درج شود.',
      matchedTerms: [
        ...matchedPriceTime,
        ...(hasDigits ? ['عدد/رقم در ورودی'] : []),
      ],
      action:
        'تاریخ استعلام قیمت یا آخرین بررسی را درج کنید و برنامه بازبینی دوره‌ای برای صفحه بگذارید.',
    });
  }

  if (input.contentType === 'comparison') {
    warnings.push({
      id: 'warn-comparison',
      category: 'comparison',
      severity: 'medium',
      title: 'الزام بی‌طرفی و معیار یکسان در مقایسه',
      description:
        'در محتوای مقایسه، استفاده از معیارهای متفاوت برای دو گزینه یا پنهان‌کردن تعارض منافع باعث بی‌اعتمادی خواننده می‌شود.',
      matchedTerms: ['نوع محتوا: مقایسه'],
      action:
        'معیارهای ارزیابی را در ابتدای جدول بنویسید، منبع مشخصات هر دو گزینه را لینک کنید و اگر خودتان یکی را می‌فروشید شفاف اعلام کنید.',
    });
  }

  // Check if any forbidden point accidentally appears in primary/secondary keywords
  const conflicts: string[] = [];
  for (const forbid of input.forbiddenPoints) {
    if (
      containsPhrase(input.primaryKeyword, forbid) ||
      input.secondaryKeywords.some((kw) => containsPhrase(kw, forbid))
    ) {
      conflicts.push(forbid);
    }
  }
  if (conflicts.length > 0) {
    warnings.push({
      id: 'warn-brand-conflict',
      category: 'brand-conflict',
      severity: 'high',
      title: 'تعارض بین نکات ممنوع و کلمات کلیدی',
      description:
        'یک یا چند عبارت از لیست «نکات ممنوع» در کلمه کلیدی اصلی یا کلمات فرعی هم وجود دارند.',
      matchedTerms: conflicts,
      action:
        'پیش از ارسال بریف به نویسنده، مشخص کنید که این عبارت مجاز است یا باید از کلمات کلیدی حذف شود.',
    });
  }

  // Always include one calm editorial reminder about non-hallucinated metrics
  warnings.push({
    id: 'warn-editorial-baseline',
    category: 'editorial',
    severity: 'info',
    title: 'یادآوری استاندارد ویراستاری: داده یا نظر ساختگی ممنوع',
    description:
      'این ابزار هیچ حجم جست‌وجو، آمار بازار یا نقل‌قول واقعی تولید نمی‌کند. تمام مثال‌های عددی، نتایج تست و نظرات کاربران در متن نهایی باید قابل راستی‌آزمایی باشند.',
    matchedTerms: [],
    action:
      'هر جا داده تأییدشده در اختیار نویسنده نیست، از برچسب «مثال فرضی» یا عبارت «نیازمند تأیید تیم فنی/موضوعی» استفاده کنید.',
  });

  return warnings;
}
