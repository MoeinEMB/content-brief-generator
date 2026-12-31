import { cleanDisplayText, countChars, extractComparisonSubjects, toPersianDigits } from './normalize';
import type {
  BriefInput,
  BriefMetadataState,
  LengthStatus,
  SearchIntentResult,
  SeoOption,
} from './types';

function evaluateLength(
  charCount: number,
  minIdeal: number,
  maxIdeal: number,
  maxAcceptable: number
): { status: LengthStatus; note: string } {
  if (charCount < minIdeal) {
    return {
      status: 'too-short',
      note: `کوتاه‌تر از بازه پیشنهادی (${toPersianDigits(minIdeal)} تا ${toPersianDigits(maxIdeal)} کاراکتر)`,
    };
  }
  if (charCount <= maxIdeal) {
    return {
      status: 'ideal',
      note: `مناسب برآورد نمایش در نتایج (${toPersianDigits(minIdeal)} تا ${toPersianDigits(maxIdeal)} کاراکتر)`,
    };
  }
  if (charCount <= maxAcceptable) {
    return {
      status: 'acceptable',
      note: `کمی طولانی؛ احتمال بریده‌شدن روی نمایشگرهای کوچک‌تر`,
    };
  }
  return {
    status: 'too-long',
    note: `بلندتر از حد معمول (${toPersianDigits(maxAcceptable)}+ کاراکتر)؛ احتمال بریده‌شدن انتهای متن`,
  };
}

export function buildTitleOption(id: string, angle: string, rawText: string): SeoOption {
  const text = cleanDisplayText(rawText);
  const charCount = countChars(text);
  const { status, note } = evaluateLength(charCount, 35, 60, 68);
  return {
    id,
    angle,
    text,
    charCount,
    status,
    statusNote: note,
  };
}

export function buildMetaOption(id: string, angle: string, rawText: string): SeoOption {
  const text = cleanDisplayText(rawText);
  const charCount = countChars(text);
  const { status, note } = evaluateLength(charCount, 110, 155, 168);
  return {
    id,
    angle,
    text,
    charCount,
    status,
    statusNote: note,
  };
}

function goalActionClause(goal: BriefInput['goal']): string {
  switch (goal) {
    case 'sell':
      return 'مشخصات، شرایط و راهنمای انتخاب را پیش از ثبت سفارش ببینید.';
    case 'lead':
      return 'برای انتخاب مطمئن‌تر، معیارهای کلیدی را بخوانید و درخواست مشاوره ثبت کنید.';
    case 'awareness':
      return 'نگاهی دقیق به نکات کاربردی و تجربه اجرایی این حوزه بیندازید.';
    case 'educate':
    default:
      return 'مراحل عملی، مثال‌های ملموس و پاسخ سؤال‌های رایج را یکجا بخوانید.';
  }
}

export function generateMetadata(
  input: BriefInput,
  intent: SearchIntentResult
): BriefMetadataState {
  const kw = cleanDisplayText(input.primaryKeyword);
  const brand = cleanDisplayText(input.brandName);
  const brandSuffix = brand ? ` | ${brand}` : '';
  const audience = cleanDisplayText(input.targetAudience) || 'مخاطبان';
  const secondaryHint = input.secondaryKeywords[0]
    ? cleanDisplayText(input.secondaryKeywords[0])
    : '';
  const comparisonSubjects = extractComparisonSubjects(kw);

  const titleCandidates: Array<{ angle: string; text: string }> = [];

  switch (input.contentType) {
    case 'guide':
      titleCandidates.push(
        { angle: 'مستقیم و آموزشی', text: `${kw}: راهنمای گام‌به‌گام و کاربردی${brandSuffix}` },
        { angle: 'مسئله‌محور برای مخاطب', text: `${kw} برای ${audience}؛ نکات مهم قبل از شروع` },
        { angle: 'سؤال‌محور (CTR)', text: `چطور ${kw} را اصولی انجام دهیم؟ + اشتباهات رایج` },
        { angle: 'جامع و ساختاریافته', text: `آشنایی کامل با ${kw}؛ از اصول تا چک‌لیست اجرا` }
      );
      break;
    case 'product':
      titleCandidates.push(
        { angle: 'مشخصات و انتخاب', text: `${kw} | ویژگی‌ها، کاربرد و راهنمای انتخاب${brandSuffix}` },
        { angle: 'کاربردی و شفاف', text: `معرفی ${kw}: برای چه کسانی مناسب است؟` },
        { angle: 'تصمیم‌محور', text: `${kw}؛ مشخصات فنی، مزایا و نکات پیش از خرید` },
        { angle: 'برندمحور', text: brand ? `${kw} با پشتیبانی ${brand}؛ بررسی کامل ویژگی‌ها` : `بررسی و مشخصات ${kw} برای خرید آگاهانه` }
      );
      break;
    case 'category':
      titleCandidates.push(
        { angle: 'دسته‌بندی و فیلتر', text: `${kw} | مقایسه مدل‌ها و راهنمای انتخاب${brandSuffix}` },
        { angle: 'مخاطب‌محور', text: `انواع ${kw} برای ${audience}؛ راهنمای سریع` },
        { angle: 'انتخاب هوشمند', text: `بررسی و انتخاب ${kw} بر اساس نیاز و بودجه` },
        { angle: 'برندمحور', text: brand ? `${kw} در ${brand} | معیارهای خرید و مدل‌ها` : `مشخصات انواع ${kw} و معیارهای انتخاب دقیق` }
      );
      break;
    case 'comparison':
      if (comparisonSubjects) {
        const [a, b] = comparisonSubjects;
        titleCandidates.push(
          { angle: 'مقایسه مستقیم', text: `مقایسه ${a} و ${b}؛ تفاوت‌ها و معیار انتخاب${brandSuffix}` },
          { angle: 'سؤال‌محور', text: `${a} یا ${b}؟ کدام گزینه برای شما مناسب‌تر است؟` },
          { angle: 'تحلیلی و بی‌طرف', text: `${a} در برابر ${b}: مزایا، محدودیت‌ها و کاربردها` },
          { angle: 'مخاطب‌محور', text: `تفاوت ${a} و ${b} برای ${audience}` }
        );
      } else {
        titleCandidates.push(
          { angle: 'مقایسه مستقیم', text: `${kw}: جدول تفاوت‌ها و معیار انتخاب${brandSuffix}` },
          { angle: 'سؤال‌محور', text: `${kw}؛ کدام گزینه برای نیاز شما مناسب‌تر است؟` },
          { angle: 'تحلیلی', text: `بررسی بی‌طرفانه ${kw}؛ مزایا و محدودیت‌های هر گزینه` },
          { angle: 'کاربردی', text: `${kw} برای ${audience}؛ راهنمای تصمیم‌گیری` }
        );
      }
      break;
    case 'buying-guide':
      titleCandidates.push(
        { angle: 'راهنمای انتخاب', text: `${kw}؛ معیارهای کلیدی و اشتباهات رایج${brandSuffix}` },
        { angle: 'ارزش‌محور', text: `قبل از خرید، در مورد ${kw} چه نکاتی را بدانیم؟` },
        { angle: 'مخاطب‌محور', text: `${kw} ویژه ${audience} + چک‌لیست بررسی` },
        { angle: 'تحلیلی', text: `معیارهای مهم در ${kw} و مقایسه سناریوهای استفاده` }
      );
      break;
    case 'landing':
    default:
      titleCandidates.push(
        { angle: 'ارزش پیشنهادی', text: `${kw} | شفافیت مراحل و درخواست مشاوره${brandSuffix}` },
        { angle: 'مخاطب‌محور', text: `${kw} ویژه ${audience}${brandSuffix}` },
        { angle: 'رفع تردید', text: `خدمات ${kw}: روند اجرا، مدارک لازم و پاسخ پرسش‌ها` },
        { angle: 'نتیجه‌محور', text: `راهکار ساختاریافته برای ${kw} با همراهی متخصص` }
      );
      break;
  }

  // Ensure titles remain within clean readable length when brand suffix is very long
  const titles = titleCandidates.map((item, idx) =>
    buildTitleOption(`title-${idx + 1}`, item.angle, item.text)
  );

  const secondaryClause = secondaryHint
    ? ` به همراه نکات کلیدی درباره ${secondaryHint}`
    : '';
  const intentHint =
    intent.primary === 'commercial'
      ? 'مزایا، محدودیت‌ها و معیارهای انتخاب'
      : intent.primary === 'transactional'
        ? 'مشخصات، شرایط بررسی و نکات مهم پیش از اقدام'
        : 'مفاهیم اصلی، مراحل کاربردی و خطاهای رایج';

  const metaCandidates: Array<{ angle: string; text: string }> = [
    {
      angle: 'خلاصه و کاربردی',
      text: `در این راهنما درباره ${kw}، ${intentHint} را برای ${audience} بررسی کرده‌ایم${secondaryClause}. ${goalActionClause(input.goal)}`,
    },
    {
      angle: 'مخاطب‌محور',
      text: `اگر به‌عنوان ${audience} دنبال شناخت دقیق‌تر ${kw} هستید، این صفحه تفاوت‌ها، نکات کلیدی و پرسش‌های پرتکرار را روشن می‌کند.`,
    },
    {
      angle: brand ? 'همراه با نام برند' : 'دعوت به اقدام ملایم',
      text: brand
        ? `مطلبی شفاف از ${brand} درباره ${kw}${secondaryClause}. پیش از تصمیم‌گیری، معیارهای مهم و نکات ویراسته‌شده را مرور کنید.`
        : `مروری منظم و بدون اغراق بر ${kw}${secondaryClause}. معیارهای انتخاب، نکات اجرایی و چک‌لیست بررسی را در همین صفحه ببینید.`,
    },
  ];

  const metaDescriptions = metaCandidates.map((item, idx) =>
    buildMetaOption(`meta-${idx + 1}`, item.angle, item.text)
  );

  return {
    titles,
    selectedTitleId: titles[0].id,
    metaDescriptions,
    selectedMetaId: metaDescriptions[0].id,
  };
}
