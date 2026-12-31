import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { toPersianDigits } from '../core/normalize';
import type { OutlineResult, OutlineSection } from '../core/types';
import { SectionShell } from './SectionShell';

interface OutlineSectionProps {
  outline: OutlineResult;
  targetWordCount: number;
  edited: boolean;
  onChange: (next: OutlineResult) => void;
}

const BUDGET_COLORS = [
  'bg-amber-700',
  'bg-amber-600',
  'bg-amber-500',
  'bg-stone-600',
  'bg-stone-500',
  'bg-orange-700',
  'bg-yellow-700',
  'bg-stone-400',
];

function recalculate(sections: OutlineSection[], base: OutlineResult): OutlineResult {
  return {
    ...base,
    sections,
    totalWords: sections.reduce((sum, s) => sum + Math.max(0, s.targetWords), 0),
  };
}

export function OutlineSectionView({
  outline,
  targetWordCount,
  edited,
  onChange,
}: OutlineSectionProps) {
  const total = Math.max(1, outline.totalWords);
  const diff = outline.totalWords - targetWordCount;

  const updateSection = (id: string, patch: Partial<OutlineSection>) => {
    const next = outline.sections.map((s) => (s.id === id ? { ...s, ...patch } : s));
    onChange(recalculate(next, outline));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= outline.sections.length) {
      return;
    }
    const copy = [...outline.sections];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    onChange(recalculate(copy, outline));
  };

  const addSection = () => {
    const newSec: OutlineSection = {
      id: `sec-custom-${Date.now()}`,
      heading: 'تیتر بخش جدید (H2)',
      purpose: 'راهنمای کوتاه درباره نکته‌ای که نویسنده باید در این بخش پوشش دهد.',
      targetWords: 200,
      assignedKeywords: [],
      subsections: [],
    };
    onChange(recalculate([...outline.sections, newSec], outline));
  };

  const removeSection = (id: string) => {
    onChange(
      recalculate(
        outline.sections.filter((s) => s.id !== id),
        outline
      )
    );
  };

  const addSubsection = (secId: string) => {
    const next = outline.sections.map((s) =>
      s.id === secId
        ? {
            ...s,
            subsections: [
              ...s.subsections,
              {
                id: `sub-custom-${Date.now()}`,
                title: 'زیرتیتر جدید (H3)',
                note: 'توضیح مختصر درباره محتوای این زیربخش.',
              },
            ],
          }
        : s
    );
    onChange(recalculate(next, outline));
  };

  const updateSubsection = (
    secId: string,
    subId: string,
    patch: { title?: string; note?: string }
  ) => {
    const next = outline.sections.map((s) =>
      s.id === secId
        ? {
            ...s,
            subsections: s.subsections.map((sub) =>
              sub.id === subId ? { ...sub, ...patch } : sub
            ),
          }
        : s
    );
    onChange(recalculate(next, outline));
  };

  const removeSubsection = (secId: string, subId: string) => {
    const next = outline.sections.map((s) =>
      s.id === secId
        ? {
            ...s,
            subsections: s.subsections.filter((sub) => sub.id !== subId),
          }
        : s
    );
    onChange(recalculate(next, outline));
  };

  return (
    <SectionShell
      id="sec-outline"
      index={3}
      title={
        <>
          ساختار پیشنهادی محتوا (<bdi dir="ltr">H1 / H2 / H3</bdi>)
        </>
      }
      subtitle="تیترها، زیربخش‌ها و بودجه کلمه هر بخش به‌صورت زنده قابل ویرایش و جابه‌جایی است."
      edited={edited}
      actions={
        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle hover:bg-accent-soft border border-border-warm hover:border-amber-300 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-accent-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          افزودن H2
        </button>
      }
    >
      <div className="space-y-5">
        {/* H1 */}
        <div className="rounded-xl bg-accent-soft/60 border border-amber-200 p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent text-white">
              H1
            </span>
            <span className="text-xs font-semibold text-accent-hover">تیتر اصلی صفحه</span>
          </div>
          <input
            type="text"
            value={outline.h1}
            onChange={(e) => onChange({ ...outline, h1: e.target.value })}
            aria-label="ویرایش تیتر اصلی H1"
            className="inline-edit-input text-base sm:text-lg font-bold text-ink"
          />
        </div>

        {/* Word Budget Allocation Bar */}
        <div className="rounded-xl bg-canvas border border-border-warm p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">
              توزیع بودجه کلمات ({toPersianDigits(outline.sections.length)} بخش H2)
            </span>
            <span className="tabular-nums font-semibold text-ink">
              مجموع فعلی: {toPersianDigits(outline.totalWords)} کلمه
              {diff !== 0 && (
                <span className="ms-2 text-[11px] font-medium text-accent-hover">
                  ({diff > 0 ? '+' : ''}
                  {toPersianDigits(diff)} نسبت به هدف {toPersianDigits(targetWordCount)})
                </span>
              )}
            </span>
          </div>
          <div
            className="w-full h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-border-warm"
            role="img"
            aria-label={`نمودار توزیع بودجه کلمات برای ${toPersianDigits(outline.totalWords)} کلمه`}
          >
            {outline.sections.map((section, idx) => {
              const pct = (Math.max(0, section.targetWords) / total) * 100;
              return (
                <div
                  key={section.id}
                  style={{ width: `${pct}%` }}
                  title={`${section.heading}: ${section.targetWords} کلمه (${Math.round(pct)}%)`}
                  className={`${BUDGET_COLORS[idx % BUDGET_COLORS.length]} h-full transition-all`}
                />
              );
            })}
          </div>
        </div>

        {/* H2 Cards */}
        <ol className="space-y-3">
          {outline.sections.map((section, idx) => {
            const pct = Math.round((Math.max(0, section.targetWords) / total) * 100);
            return (
              <li
                key={section.id}
                className="rounded-xl border border-border-warm bg-surface p-3.5 sm:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1 min-w-[200px]">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-1 rounded bg-surface-subtle text-ink-secondary border border-border-warm mt-1 shrink-0 tabular-nums">
                      H2-{idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={section.heading}
                        onChange={(e) =>
                          updateSection(section.id, { heading: e.target.value })
                        }
                        aria-label={`ویرایش تیتر بخش ${toPersianDigits(idx + 1)}`}
                        className="inline-edit-input text-sm sm:text-base font-bold text-ink"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-1 bg-surface-subtle border border-border-warm rounded-lg px-2 py-1">
                      <input
                        type="number"
                        min={50}
                        max={2000}
                        step={25}
                        value={section.targetWords}
                        onChange={(e) =>
                          updateSection(section.id, {
                            targetWords: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`تعداد کلمه بخش ${toPersianDigits(idx + 1)}`}
                        className="w-14 text-center bg-transparent text-xs font-bold tabular-nums text-ink focus:outline-none"
                      />
                      <span className="text-[10px] text-ink-hint tabular-nums">
                        کلمه ({toPersianDigits(pct)}٪)
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      aria-label={`انتقال بخش ${toPersianDigits(idx + 1)} به بالا`}
                      className="p-1.5 rounded-lg border border-border-warm text-ink-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-35 disabled:pointer-events-none no-print"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === outline.sections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      aria-label={`انتقال بخش ${toPersianDigits(idx + 1)} به پایین`}
                      className="p-1.5 rounded-lg border border-border-warm text-ink-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-35 disabled:pointer-events-none no-print"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {outline.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSection(section.id)}
                        aria-label={`حذف بخش ${toPersianDigits(idx + 1)}`}
                        className="p-1.5 rounded-lg border border-border-warm text-ink-hint hover:text-red-700 hover:bg-red-50 hover:border-red-200 no-print"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Purpose note */}
                <textarea
                  rows={2}
                  value={section.purpose}
                  onChange={(e) => updateSection(section.id, { purpose: e.target.value })}
                  aria-label={`راهنمای نگارش بخش ${toPersianDigits(idx + 1)}`}
                  className="inline-edit-input text-xs sm:text-sm text-ink-secondary leading-relaxed resize-y"
                />

                {/* Assigned secondary keywords */}
                {section.assignedKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 px-1">
                    <span className="text-[11px] font-medium text-ink-hint">
                      کلمات فرعی پیشنهادی:
                    </span>
                    {section.assignedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-accent-hover border border-amber-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                {/* H3 Subsections */}
                <div className="ps-3 sm:ps-5 border-s-2 border-border-warm space-y-2">
                  {section.subsections.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-lg bg-canvas/80 border border-border-warm/80 p-2.5 flex items-start gap-2"
                    >
                      <span className="font-mono text-[10px] font-semibold text-accent-hover bg-surface px-1.5 py-0.5 rounded border border-border-warm mt-1 shrink-0">
                        H3
                      </span>
                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          value={sub.title}
                          onChange={(e) =>
                            updateSubsection(section.id, sub.id, { title: e.target.value })
                          }
                          aria-label="عنوان زیرتیتر H3"
                          className="inline-edit-input text-xs sm:text-sm font-semibold text-ink py-0.5"
                        />
                        <input
                          type="text"
                          value={sub.note}
                          onChange={(e) =>
                            updateSubsection(section.id, sub.id, { note: e.target.value })
                          }
                          aria-label="راهنمای زیرتیتر H3"
                          className="inline-edit-input text-xs text-ink-muted py-0.5"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSubsection(section.id, sub.id)}
                        aria-label="حذف زیرتیتر H3"
                        className="p-1 text-ink-hint hover:text-red-700 rounded no-print shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addSubsection(section.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-hover py-0.5 no-print"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    افزودن زیرتیتر H3
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </SectionShell>
  );
}
