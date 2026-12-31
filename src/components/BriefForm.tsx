import { useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  BookOpenText,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Megaphone,
  Plus,
  RotateCcw,
  Scale,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CONTENT_GOALS,
  CONTENT_TYPES,
  TONE_PRESETS,
  WORD_COUNT_PRESETS,
  type BriefInput,
  type ContentType,
} from '../core/types';
import { parseKeywordList, parseLineList, toPersianDigits } from '../core/normalize';

interface BriefFormProps {
  input: BriefInput;
  errors: Record<string, string>;
  onChange: (next: BriefInput) => void;
  onSubmit: () => void;
  onResetForm: () => void;
  onOpenTemplates: () => void;
}

const TYPE_ICONS: Record<ContentType, typeof BookOpenText> = {
  guide: BookOpenText,
  product: ShoppingBag,
  category: Layers,
  comparison: Scale,
  'buying-guide': Compass,
  landing: Megaphone,
};

export function BriefForm({
  input,
  errors,
  onChange,
  onSubmit,
  onResetForm,
  onOpenTemplates,
}: BriefFormProps) {
  const [secondaryDraft, setSecondaryDraft] = useState('');
  const [brandSectionOpen, setBrandSectionOpen] = useState(
    Boolean(
      input.brandName ||
        input.mandatoryPoints.length > 0 ||
        input.forbiddenPoints.length > 0
    )
  );
  const [mandatoryText, setMandatoryText] = useState(input.mandatoryPoints.join('\n'));
  const [forbiddenText, setForbiddenText] = useState(input.forbiddenPoints.join('\n'));

  // Sync textarea mirrors when parent resets/loads a template
  const mandatoryJoined = input.mandatoryPoints.join('\n');
  const forbiddenJoined = input.forbiddenPoints.join('\n');
  const [prevMandatoryJoined, setPrevMandatoryJoined] = useState(mandatoryJoined);
  const [prevForbiddenJoined, setPrevForbiddenJoined] = useState(forbiddenJoined);

  if (mandatoryJoined !== prevMandatoryJoined) {
    setPrevMandatoryJoined(mandatoryJoined);
    const parsedCurrent = parseLineList(mandatoryText).join('\n');
    if (parsedCurrent !== mandatoryJoined) {
      setMandatoryText(mandatoryJoined);
    }
  }

  if (forbiddenJoined !== prevForbiddenJoined) {
    setPrevForbiddenJoined(forbiddenJoined);
    const parsedCurrent = parseLineList(forbiddenText).join('\n');
    if (parsedCurrent !== forbiddenJoined) {
      setForbiddenText(forbiddenJoined);
    }
  }

  const addSecondaryKeywords = (raw: string) => {
    const newTerms = parseKeywordList(raw, input.primaryKeyword);
    if (newTerms.length === 0) {
      return;
    }
    const merged = parseKeywordList(
      [...input.secondaryKeywords, ...newTerms].join('\n'),
      input.primaryKeyword
    );
    onChange({ ...input, secondaryKeywords: merged });
    setSecondaryDraft('');
  };

  const handleSecondaryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === '،') {
      event.preventDefault();
      addSecondaryKeywords(secondaryDraft);
    } else if (
      event.key === 'Backspace' &&
      !secondaryDraft &&
      input.secondaryKeywords.length > 0
    ) {
      onChange({
        ...input,
        secondaryKeywords: input.secondaryKeywords.slice(0, -1),
      });
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (secondaryDraft.trim()) {
      addSecondaryKeywords(secondaryDraft);
    }
    onSubmit();
  };

  const handleMandatoryChange = (value: string) => {
    setMandatoryText(value);
    const nextList = parseLineList(value);
    setPrevMandatoryJoined(nextList.join('\n'));
    onChange({ ...input, mandatoryPoints: nextList });
  };

  const handleForbiddenChange = (value: string) => {
    setForbiddenText(value);
    const nextList = parseLineList(value);
    setPrevForbiddenJoined(nextList.join('\n'));
    onChange({ ...input, forbiddenPoints: nextList });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="paper-card rounded-2xl border-t-2 border-t-accent p-5 space-y-5"
      noValidate
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-ink">ورودی‌های بریف</h2>
          <p className="text-xs text-ink-hint mt-0.5">
            مشخصات صفحه را وارد کنید تا سند بریف تولید شود.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTemplates}
          className="text-xs font-medium text-accent hover:text-accent-hover underline underline-offset-4 shrink-0"
        >
          شروع از قالب
        </button>
      </div>

      {/* Primary Keyword */}
      <div>
        <label htmlFor="primary-keyword" className="block text-xs font-semibold text-ink mb-1.5">
          کلمه کلیدی اصلی <span className="text-red-700" aria-hidden="true">*</span>
        </label>
        <input
          id="primary-keyword"
          type="text"
          value={input.primaryKeyword}
          onChange={(e) => onChange({ ...input, primaryKeyword: e.target.value })}
          placeholder="مثلاً: راهنمای خرید لپ‌تاپ برنامه‌نویسی"
          aria-invalid={Boolean(errors.primaryKeyword)}
          aria-describedby={errors.primaryKeyword ? 'primary-keyword-error' : undefined}
          className={`w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-hint/70 border transition-colors ${
            errors.primaryKeyword
              ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
              : 'border-border-strong focus:border-accent focus:ring-2 focus:ring-amber-100'
          }`}
        />
        {errors.primaryKeyword && (
          <p id="primary-keyword-error" className="text-xs text-red-700 mt-1">
            {errors.primaryKeyword}
          </p>
        )}
      </div>

      {/* Secondary Keywords (Chips) */}
      <div>
        <label htmlFor="secondary-keywords" className="block text-xs font-semibold text-ink mb-1.5">
          کلمه‌های کلیدی فرعی
          <span className="font-normal text-ink-hint ms-1.5">
            (Enter یا ویرگول برای افزودن)
          </span>
        </label>
        <div className="flex gap-1.5">
          <input
            id="secondary-keywords"
            type="text"
            value={secondaryDraft}
            onChange={(e) => setSecondaryDraft(e.target.value)}
            onKeyDown={handleSecondaryKeyDown}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData('text');
              if (/[\n,،;؛]/.test(pasted)) {
                e.preventDefault();
                addSecondaryKeywords(pasted);
              }
            }}
            placeholder="مثلاً: رم مناسب، پردازنده سری U"
            className="flex-1 min-w-0 rounded-xl bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent focus:ring-2 focus:ring-amber-100"
          />
          <button
            type="button"
            onClick={() => addSecondaryKeywords(secondaryDraft)}
            aria-label="افزودن کلمه کلیدی فرعی"
            className="px-2.5 rounded-xl border border-border-warm bg-surface-subtle text-ink-secondary hover:border-border-strong hover:text-ink transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {input.secondaryKeywords.length > 0 && (
          <ul
            aria-label="لیست کلمه‌های کلیدی فرعی"
            className="flex flex-wrap gap-1.5 mt-2.5"
          >
            {input.secondaryKeywords.map((kw) => (
              <li
                key={kw}
                className="inline-flex items-center gap-1 rounded-full bg-surface-subtle border border-border-warm px-2.5 py-1 text-xs text-ink-secondary"
              >
                <span>{kw}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...input,
                      secondaryKeywords: input.secondaryKeywords.filter((item) => item !== kw),
                    })
                  }
                  aria-label={`حذف ${kw}`}
                  className="text-ink-hint hover:text-red-700 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Content Type Grid */}
      <fieldset>
        <legend className="text-xs font-semibold text-ink mb-2">نوع محتوا</legend>
        <div className="grid grid-cols-2 gap-2">
          {CONTENT_TYPES.map((typeMeta) => {
            const Icon = TYPE_ICONS[typeMeta.value];
            const active = input.contentType === typeMeta.value;
            return (
              <button
                key={typeMeta.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...input,
                    contentType: typeMeta.value,
                    targetWordCount: typeMeta.defaultWordCount,
                  })
                }
                className={`text-start rounded-xl border p-2.5 transition-all flex items-start gap-2 ${
                  active
                    ? 'bg-accent-soft border-accent text-ink shadow-xs'
                    : 'bg-surface border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    active ? 'text-accent' : 'text-ink-hint'
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold leading-tight">
                    {typeMeta.shortLabel}
                  </span>
                  <span className="block text-[10px] text-ink-hint mt-0.5 tabular-nums">
                    حدود {toPersianDigits(typeMeta.defaultWordCount)} کلمه
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Target Audience */}
      <div>
        <label htmlFor="target-audience" className="block text-xs font-semibold text-ink mb-1.5">
          مخاطب هدف
        </label>
        <input
          id="target-audience"
          type="text"
          value={input.targetAudience}
          onChange={(e) => onChange({ ...input, targetAudience: e.target.value })}
          placeholder="مثلاً: مدیران فروشگاه اینترنتی، دانشجویان مهندسی"
          className="w-full rounded-xl bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent focus:ring-2 focus:ring-amber-100"
        />
      </div>

      {/* Content Goal */}
      <fieldset>
        <legend className="text-xs font-semibold text-ink mb-2">هدف محتوا</legend>
        <div className="grid grid-cols-2 gap-2">
          {CONTENT_GOALS.map((goal) => {
            const active = input.goal === goal.value;
            return (
              <button
                key={goal.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...input, goal: goal.value })}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-accent text-white border-accent'
                    : 'bg-surface border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong'
                }`}
              >
                {goal.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Tone */}
      <div>
        <label htmlFor="content-tone" className="block text-xs font-semibold text-ink mb-1.5">
          لحن محتوا
        </label>
        <input
          id="content-tone"
          type="text"
          value={input.tone}
          onChange={(e) => onChange({ ...input, tone: e.target.value })}
          placeholder="مثلاً: حرفه‌ای و صمیمی"
          className="w-full rounded-xl bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent focus:ring-2 focus:ring-amber-100"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {TONE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange({ ...input, tone: preset })}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                input.tone === preset
                  ? 'bg-accent-soft border-accent/50 text-accent-hover font-medium'
                  : 'bg-surface-subtle border-border-warm text-ink-muted hover:text-ink'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Word Count */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="word-count-number" className="text-xs font-semibold text-ink">
            تعداد کلمه تقریبی
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="word-count-number"
              type="number"
              min={300}
              max={5000}
              step={50}
              value={input.targetWordCount}
              onChange={(e) =>
                onChange({
                  ...input,
                  targetWordCount: Number(e.target.value) || 300,
                })
              }
              className="w-20 rounded-lg border border-border-warm bg-surface px-2 py-1 text-xs font-semibold text-center tabular-nums text-ink focus:border-accent"
            />
            <span className="text-[11px] text-ink-hint">کلمه</span>
          </div>
        </div>
        <input
          type="range"
          min={300}
          max={4000}
          step={50}
          value={Math.min(4000, Math.max(300, input.targetWordCount))}
          onChange={(e) =>
            onChange({ ...input, targetWordCount: Number(e.target.value) })
          }
          aria-label="تنظیم تعداد کلمه تقریبی"
          className="editorial-range"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {WORD_COUNT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange({ ...input, targetWordCount: preset })}
              className={`tabular-nums text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                input.targetWordCount === preset
                  ? 'bg-accent-soft border-accent/50 text-accent-hover font-medium'
                  : 'bg-surface-subtle border-border-warm text-ink-muted hover:text-ink'
              }`}
            >
              {toPersianDigits(preset)}
            </button>
          ))}
        </div>
        {errors.targetWordCount && (
          <p className="text-xs text-red-700 mt-1">{errors.targetWordCount}</p>
        )}
      </div>

      {/* Collapsible Brand & Rules */}
      <div className="rounded-xl border border-border-warm bg-surface-subtle/60 overflow-hidden">
        <button
          type="button"
          aria-expanded={brandSectionOpen}
          onClick={() => setBrandSectionOpen((prev) => !prev)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors"
        >
          <span>
            نام برند و نکات اجباری / ممنوع
            {(input.mandatoryPoints.length > 0 || input.forbiddenPoints.length > 0) && (
              <span className="ms-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-accent-tint text-accent-hover tabular-nums">
                {toPersianDigits(input.mandatoryPoints.length + input.forbiddenPoints.length)} مورد
              </span>
            )}
          </span>
          {brandSectionOpen ? (
            <ChevronUp className="w-4 h-4 text-ink-hint" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-ink-hint" aria-hidden="true" />
          )}
        </button>

        {brandSectionOpen && (
          <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-border-warm bg-surface">
            <div>
              <label htmlFor="brand-name" className="block text-xs font-medium text-ink-secondary mb-1">
                نام برند (اختیاری)
              </label>
              <input
                id="brand-name"
                type="text"
                value={input.brandName}
                onChange={(e) => onChange({ ...input, brandName: e.target.value })}
                placeholder="مثلاً: تک‌راهنما"
                className="w-full rounded-lg bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="mandatory-points" className="block text-xs font-medium text-ink-secondary mb-1">
                نکات اجباری <span className="text-[11px] text-ink-hint">(هر خط یک مورد)</span>
              </label>
              <textarea
                id="mandatory-points"
                rows={3}
                value={mandatoryText}
                onChange={(e) => handleMandatoryChange(e.target.value)}
                placeholder={'مثال:\nدرج تاریخ آخرین بررسی\nتوضیح ساده معیار انتخاب'}
                className="w-full rounded-lg bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent resize-y"
              />
            </div>

            <div>
              <label htmlFor="forbidden-points" className="block text-xs font-medium text-ink-secondary mb-1">
                نکات ممنوع و خط قرمزها <span className="text-[11px] text-ink-hint">(هر خط یک مورد)</span>
              </label>
              <textarea
                id="forbidden-points"
                rows={3}
                value={forbiddenText}
                onChange={(e) => handleForbiddenChange(e.target.value)}
                placeholder={'مثال:\nادعای «بهترین در ایران»\nذکر قیمت بدون منبع'}
                className="w-full rounded-lg bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-ink-hint/70 border border-border-warm focus:border-accent resize-y"
              />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="pt-1 space-y-2">
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm py-2.5 px-4 shadow-xs transition-colors"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          ساخت / بازتولید بریف محتوا
        </button>

        <button
          type="button"
          onClick={onResetForm}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-subtle py-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          پاک‌کردن فرم و شروع بریف خام
        </button>
      </div>
    </form>
  );
}
