import {
  cleanDisplayText,
  extractComparisonSubjects,
  tokenize,
} from './normalize';
import type {
  BriefInput,
  OutlineResult,
  OutlineSection,
  OutlineSubsection,
} from './types';

interface SectionBlueprint {
  heading: string;
  purpose: string;
  ratio: number;
  allowKeywords: boolean;
  subsections: Array<{ title: string; note: string }>;
}

/**
 * Distributes `total` across `ratios` using largest-remainder rounding
 * so the returned integers ALWAYS sum to `total` exactly.
 */
export function distributeWordBudget(total: number, ratios: number[]): number[] {
  const safeTotal = Math.max(200, Math.round(total));
  if (ratios.length === 0) {
    return [];
  }
  const ratioSum = ratios.reduce((acc, r) => acc + Math.max(0.01, r), 0);
  const rawShares = ratios.map((r) => (Math.max(0.01, r) / ratioSum) * safeTotal);
  const floored = rawShares.map((share) => Math.floor(share));
  const remainder = safeTotal - floored.reduce((acc, n) => acc + n, 0);

  const remainders = rawShares
    .map((share, idx) => ({ idx, frac: share - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i += 1) {
    floored[remainders[i % remainders.length].idx] += 1;
  }

  return floored;
}

function buildBlueprints(
  input: BriefInput,
  comparisonSubjects?: [string, string]
): { h1: string; items: SectionBlueprint[] } {
  const kw = cleanDisplayText(input.primaryKeyword);
  const audience = cleanDisplayText(input.targetAudience) || 'مخاطبان';
  const brand = cleanDisplayText(input.brandName);

  switch (input.contentType) {
    case 'guide': {
      const items: SectionBlueprint[] = [
        {
          heading: `${kw} دقیقاً چیست و چرا برای ${audience} اهمیت دارد؟`,
          purpose: 'پاسخ مستقیم در پاراگراف اول، تعریف روشن و بیان ارزش عملی موضوع بدون مقدمه‌چینی اضافی.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [
            { title: 'مفهوم کلیدی به زبان ساده', note: 'در ۳ تا ۴ جمله تعریف کاربردی بدهید.' },
            { title: 'چه زمانی به آن نیاز پیدا می‌کنید؟', note: '۲ تا ۳ سناریوی واقعی از نیاز مخاطب ذکر کنید.' },
          ],
        },
        {
          heading: 'پیش‌نیازها و نکات مهم پیش از شروع',
          purpose: 'آماده‌سازی ذهنی و ابزاری مخاطب قبل از ورود به مراحل اجرایی.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [
            { title: 'ابزارها یا داده‌های مورد نیاز', note: 'فهرست کوتاه و قابل چک کردن.' },
          ],
        },
        {
          heading: `مراحل گام‌به‌گام ${kw}`,
          purpose: 'بدنه اصلی مقاله؛ هر گام باید یک خروجی مشخص، مثال عملی و معیار موفقیت داشته باشد.',
          ratio: 0.28,
          allowKeywords: true,
          subsections: [
            { title: 'گام اول: طراحی ساختار اولیه و تعیین معیارها', note: 'توضیح اقدام مشخص به‌همراه مثال.' },
            { title: 'گام دوم: پیاده‌سازی و پایش روند', note: 'توضیح چالش‌های احتمالی هنگام اجرا.' },
            { title: 'گام سوم: بازبینی و بهبود خروجی', note: 'شاخص‌های واقعی بررسی کیفیت بدون عدد ساختگی.' },
          ],
        },
        {
          heading: 'مثال واقعی یا سناریوی کاربردی',
          purpose: 'متمایز کردن مقاله از متن‌های عمومی با یک تجربه یا سناریوی ملموس.',
          ratio: 0.16,
          allowKeywords: true,
          subsections: [
            { title: 'چالش اولیه و تصمیم اتخاذشده', note: 'اگر داده واقعی ندارید، با برچسب «مثال فرضی آموزشی» شفاف بنویسید.' },
          ],
        },
        {
          heading: 'اشتباهات رایج و روش جلوگیری از آن‌ها',
          purpose: 'برجسته کردن خطاهایی که باعث اتلاف وقت یا نتیجه ضعیف می‌شود.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [
            { title: 'خطاهای پرتکرار تازه‌کارها', note: 'به شکل جفت «اشتباه ← راه‌حل» بنویسید.' },
          ],
        },
        {
          heading: 'جمع‌بندی و گام بعدی پیشنهادی',
          purpose: 'خلاصه ۳ نکته کلیدی و هدایت ملایم به اقدام بعدی.',
          ratio: 0.14,
          allowKeywords: false,
          subsections: [],
        },
      ];

      if (input.targetWordCount >= 2000) {
        items.splice(4, 0, {
          heading: 'معیارهای ارزیابی کیفیت و شاخص‌های کلیدی',
          purpose: 'کمک به خواننده برای سنجش اینکه آیا اجرا واقعاً اثربخش بوده است یا نه.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [
            { title: 'چه شاخص‌هایی ارزش پیگیری دارند؟', note: 'بین شاخص ظاهری و شاخص اثر واقعی تفکیک قائل شوید.' },
          ],
        });
      }

      return {
        h1: `${kw}: راهنمای جامع و کاربردی برای ${audience}`,
        items,
      };
    }

    case 'product': {
      const items: SectionBlueprint[] = [
        {
          heading: `معرفی کوتاه ${kw} و مناسب‌ترین کاربرد آن`,
          purpose: 'توضیح سریع این‌که این محصول دقیقاً چه مشکلی را برای چه مخاطبی حل می‌کند.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'ویژگی‌های کلیدی و مشخصات فنی',
          purpose: 'ارائه جدول یا لیست واقعی از مشخصات تأییدشده محصول بدون صفات مبهم و تبلیغاتی.',
          ratio: 0.24,
          allowKeywords: true,
          subsections: [
            { title: 'جزئیات ساخت، ابعاد یا عملکرد', note: 'تنها مقادیر تأییدشده توسط تیم محصول یا تولیدکننده درج شود.' },
            { title: 'اقلام داخل بسته یا خدمات همراه', note: 'شفافیت درباره آن‌چه خریدار دریافت می‌کند.' },
          ],
        },
        {
          heading: 'این محصول برای چه کسانی مناسب است (و برای چه کسانی نه)؟',
          purpose: 'افزایش اعتماد و کاهش مرجوعی با تعیین شفاف تناسب محصول با نیاز.',
          ratio: 0.2,
          allowKeywords: true,
          subsections: [
            { title: 'مناسب برای', note: '۲ تا ۳ گروه کاربری مشخص.' },
            { title: 'ممکن است انتخاب مناسبی نباشد اگر...', note: 'صداقت در بیان محدودیت باعث افزایش اعتماد می‌شود.' },
          ],
        },
        {
          heading: 'نحوه استفاده، نگهداری و نکات کاربردی',
          purpose: 'کاهش سؤال‌های پیش از خرید و نشان دادن آشنایی عملی با محصول.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: brand ? `شرایط خرید، گارانتی و پشتیبانی در ${brand}` : 'شرایط خرید، گارانتی و پاسخ به تردیدهای رایج',
          purpose: 'اطلاعات دقیق درباره ارسال، ضمانت اصالت، بازگشت کالا و پشتیبانی.',
          ratio: 0.2,
          allowKeywords: false,
          subsections: [],
        },
      ];
      return {
        h1: kw,
        items,
      };
    }

    case 'category': {
      const items: SectionBlueprint[] = [
        {
          heading: `آشنایی با دسته ${kw}`,
          purpose: 'معرفی کوتاه (۲ تا ۳ خط بالا یا پایین لیست محصولات) برای کمک به درک سریع تنوع این دسته.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: `معیارهای کلیدی برای انتخاب ${kw}`,
          purpose: 'راهنمای فشرده برای استفاده بهتر از فیلترها و مقایسه گزینه‌های موجود در صفحه.',
          ratio: 0.3,
          allowKeywords: true,
          subsections: [
            { title: 'تطبیق ویژگی‌ها با نیاز واقعی', note: 'معیارهای فنی یا کاربردی مهم را ساده توضیح دهید.' },
            { title: 'توازن میان کیفیت، خدمات و بودجه', note: 'بدون اعلام قیمت ثابت که زود قدیمی می‌شود.' },
          ],
        },
        {
          heading: `دسته‌بندی یا انواع رایج ${kw}`,
          purpose: 'تفکیک زیرشاخه‌ها و لینک طبیعی به صفحات زیرمجموعه یا محصولات کلیدی.',
          ratio: 0.24,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'نکات خرید مطمئن و بررسی مشخصات',
          purpose: 'پاسخ کوتاه به دغدغه‌های خرید مانند گارانتی، اصالت، خدمات پس از فروش و مقایسه مدل‌ها.',
          ratio: 0.16,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'جمع‌بندی کوتاه پیش از انتخاب نهایی',
          purpose: 'هدایت مخاطب به استفاده از فیلترها یا خواندن راهنمای خرید تکمیلی.',
          ratio: 0.12,
          allowKeywords: false,
          subsections: [],
        },
      ];
      return {
        h1: kw,
        items,
      };
    }

    case 'comparison': {
      const subjectA = comparisonSubjects?.[0] ?? 'گزینه اول';
      const subjectB = comparisonSubjects?.[1] ?? 'گزینه دوم';
      const items: SectionBlueprint[] = [
        {
          heading: `خلاصه سریع: ${subjectA} یا ${subjectB}؟`,
          purpose: 'پاسخ فوری برای خواننده‌ای که می‌خواهد در ۳۰ ثانیه تفاوت اصلی را بفهمد.',
          ratio: 0.12,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: `جدول مقایسه مستقیم ${subjectA} و ${subjectB}`,
          purpose: 'مقایسه کنارهم بر اساس معیارهای یکسان و شفاف (همراه با تاریخ آخرین بررسی).',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [
            { title: 'معیارهای کلیدی مقایسه', note: 'کاربرد، هزینه/ارزش، مزایا، محدودیت‌ها و تناسب با مخاطب.' },
          ],
        },
        {
          heading: `بررسی دقیق ${subjectA}`,
          purpose: 'معرفی منصفانه نقاط قوت و محدودیت‌های گزینه اول بر اساس داده یا مشخصات معتبر.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [
            { title: 'نقاط قوت', note: '۳ تا ۴ مزیت قابل اتکا.' },
            { title: 'محدودیت‌ها', note: 'واقع‌گرایانه و بدون تخریب.' },
          ],
        },
        {
          heading: `بررسی دقیق ${subjectB}`,
          purpose: 'ارزیابی گزینه دوم با همان معیارهای بخش قبل برای حفظ بی‌طرفی تحریری.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [
            { title: 'نقاط قوت', note: '۳ تا ۴ مزیت قابل اتکا.' },
            { title: 'محدودیت‌ها', note: 'ذکر شرایطی که این گزینه انتخاب مناسبی نیست.' },
          ],
        },
        {
          heading: 'تفاوت‌های تعیین‌کننده در عمل',
          purpose: 'تحلیل عمیق‌تر معیارهایی که واقعاً تصمیم خرید یا استفاده را تغییر می‌دهند.',
          ratio: 0.18,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'کدام گزینه برای کدام مخاطب مناسب‌تر است؟',
          purpose: 'توصیه سناریومحور (نه نسخه واحد!) برای کمک به تصمیم آگاهانه.',
          ratio: 0.16,
          allowKeywords: false,
          subsections: [],
        },
      ];
      return {
        h1: comparisonSubjects
          ? `مقایسه ${subjectA} و ${subjectB}: تفاوت‌ها و انتخاب مناسب`
          : `${kw}: بررسی بی‌طرفانه تفاوت‌ها و معیار انتخاب`,
        items,
      };
    }

    case 'buying-guide': {
      const items: SectionBlueprint[] = [
        {
          heading: `پیش از بررسی گزینه‌ها در ${kw} چه مواردی را روشن کنید؟`,
          purpose: 'تعیین نیاز واقعی، بودجه و سناریوی استفاده مخاطب پیش از معرفی هر ویژگی.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'مهم‌ترین معیارهای فنی و کاربردی انتخاب',
          purpose: 'قلب راهنمای خرید؛ هر معیار باید توضیح دهد چه تأثیری روی تجربه روزمره کاربر دارد.',
          ratio: 0.28,
          allowKeywords: true,
          subsections: [
            { title: 'معیارهای ضروری (غیرقابل چشم‌پوشی)', note: 'حداقل‌های لازم برای یک انتخاب مطمئن.' },
            { title: 'ویژگی‌های تکمیلی (بسته به بودجه و نیاز)', note: 'چه زمانی هزینه بیشتر منطقی است؟' },
            { title: 'نکات مربوط به دوام، پشتیبانی و گارانتی', note: 'ارزیابی هزینه کل مالکیت.' },
          ],
        },
        {
          heading: 'پیشنهاد گزینه‌ها بر اساس سناریوی استفاده و بودجه',
          purpose: 'دسته‌بندی نیازها (اقتصادی، متعادل، حرفه‌ای) بدون ادعای «بهترین برای همه».',
          ratio: 0.22,
          allowKeywords: true,
          subsections: [
            { title: 'بازه اقتصادی / شروع کار', note: 'معیارهای قابل قبول و مصالحه‌های منطقی.' },
            { title: 'بازه متعادل برای استفاده روزمره', note: 'توازن میان امکانات و هزینه.' },
            { title: 'بازه تخصصی / حرفه‌ای', note: 'چه کاربرانی واقعاً به آن نیاز دارند.' },
          ],
        },
        {
          heading: 'اشتباهات رایج هنگام خرید',
          purpose: 'جلوگیری از تصمیم‌های هیجانی یا اتکا به اعداد تبلیغاتی.',
          ratio: 0.14,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'چک‌لیست نهایی پیش از ثبت سفارش',
          purpose: 'لیست قابل مرور برای اطمینان از پوشش نکات فنی، اصالت و شرایط بازگشت.',
          ratio: 0.12,
          allowKeywords: false,
          subsections: [],
        },
        {
          heading: 'جمع‌بندی و گام بعدی',
          purpose: 'خلاصه تصمیم‌گیری و لینک به دسته‌بندی یا صفحات مقایسه مرتبط.',
          ratio: 0.1,
          allowKeywords: false,
          subsections: [],
        },
      ];
      return {
        h1: `${kw} برای ${audience}`,
        items,
      };
    }

    case 'landing':
    default: {
      const items: SectionBlueprint[] = [
        {
          heading: 'مسئله اصلی مخاطب و ارزش پیشنهادی ما',
          purpose: 'بخش Hero؛ توضیح شفاف اینکه چه خدمتی ارائه می‌شود، برای چه کسی است و چه مشکلی را کم می‌کند.',
          ratio: 0.16,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: brand ? `خدمات ${kw} در ${brand} چه مواردی را شامل می‌شود؟` : `دامنه خدمات ${kw}`,
          purpose: 'شرح دقیق خروجی‌ها و مواردی که در خدمت گنجانده شده (و در صورت نیاز مواردی که شامل نمی‌شود).',
          ratio: 0.24,
          allowKeywords: true,
          subsections: [
            { title: 'خروجی‌های ملموس برای مشتری', note: 'از شعارهای کلی پرهیز کنید؛ تحویل‌دادنی‌ها را نام ببرید.' },
          ],
        },
        {
          heading: 'فرآیند همکاری در چند گام شفاف',
          purpose: 'کاهش ابهام و اصطکاک پیش از ثبت درخواست با توضیح گام‌به‌گام روند کار.',
          ratio: 0.2,
          allowKeywords: true,
          subsections: [
            { title: 'از اولین تماس تا تحویل و پشتیبانی', note: 'بازه زمانی تقریبی را فقط در صورت تأیید واقعی درج کنید.' },
          ],
        },
        {
          heading: 'شواهد اعتماد و شفافیت تخصصی',
          purpose: 'معرفی واقعی تیم، مجوزها، رویکرد کار و نمونه پروژه‌های قابل استناد (بدون عدد یا رضایت‌نامه ساختگی).',
          ratio: 0.2,
          allowKeywords: true,
          subsections: [],
        },
        {
          heading: 'مخاطبان مناسب و دعوت به اقدام شفاف',
          purpose: 'رفع آخرین تردیدها، توضیح دقیق اینکه پس از پر کردن فرم چه اتفاقی می‌افتد.',
          ratio: 0.2,
          allowKeywords: false,
          subsections: [],
        },
      ];
      return {
        h1: `${kw} ویژه ${audience}`,
        items,
      };
    }
  }
}

/**
 * Assigns secondary keywords across eligible H2 sections using token overlap,
 * falling back deterministically to the least-loaded eligible section.
 */
export function mapSecondaryKeywordsToSections(
  secondaryKeywords: string[],
  sections: OutlineSection[],
  eligibleIndexes: number[]
): void {
  if (secondaryKeywords.length === 0 || eligibleIndexes.length === 0) {
    return;
  }

  for (const secKw of secondaryKeywords) {
    const kwTokens = tokenize(secKw);
    let bestIdx = eligibleIndexes[0];
    let bestScore = -1;

    for (const idx of eligibleIndexes) {
      const section = sections[idx];
      const headingTokens = new Set(
        tokenize(`${section.heading} ${section.purpose} ${section.subsections.map((s) => s.title).join(' ')}`)
      );
      const overlap = kwTokens.reduce((sum, tok) => sum + (headingTokens.has(tok) ? 1 : 0), 0);
      // Slight load balancing penalty so all keywords don't pile onto one section
      const loadPenalty = section.assignedKeywords.length * 0.4;
      const score = overlap - loadPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }

    sections[bestIdx].assignedKeywords.push(secKw);
  }
}

export function generateOutline(input: BriefInput): OutlineResult {
  const comparisonSubjects = extractComparisonSubjects(input.primaryKeyword);
  const { h1, items } = buildBlueprints(input, comparisonSubjects);

  // Trim optional extra section if word count is very compact
  let effectiveItems = items;
  if (input.targetWordCount <= 600 && items.length > 4) {
    effectiveItems = items.slice(0, 4);
  }

  const budget = distributeWordBudget(
    input.targetWordCount,
    effectiveItems.map((item) => item.ratio)
  );

  const sections: OutlineSection[] = effectiveItems.map((item, sIdx) => {
    const subsections: OutlineSubsection[] = item.subsections.map((sub, subIdx) => ({
      id: `sub-${sIdx + 1}-${subIdx + 1}`,
      title: sub.title,
      note: sub.note,
    }));

    return {
      id: `sec-${sIdx + 1}`,
      heading: cleanDisplayText(item.heading),
      purpose: item.purpose,
      targetWords: budget[sIdx] ?? 0,
      assignedKeywords: [],
      subsections,
    };
  });

  const eligibleIndexes = effectiveItems
    .map((item, idx) => (item.allowKeywords ? idx : -1))
    .filter((idx) => idx >= 0);

  mapSecondaryKeywordsToSections(
    input.secondaryKeywords,
    sections,
    eligibleIndexes.length > 0 ? eligibleIndexes : sections.map((_, i) => i)
  );

  const totalWords = sections.reduce((sum, section) => sum + section.targetWords, 0);

  return {
    h1: cleanDisplayText(h1),
    sections,
    totalWords,
    ...(comparisonSubjects ? { comparisonSubjects } : {}),
  };
}
