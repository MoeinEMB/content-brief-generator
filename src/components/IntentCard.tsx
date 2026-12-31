import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { toPersianDigits } from '../core/normalize';
import { INTENT_LABELS, type SearchIntentResult } from '../core/types';
import { SectionShell } from './SectionShell';

interface IntentCardProps {
  intent: SearchIntentResult;
}

const SOURCE_LABELS: Record<SearchIntentResult['matchedSignals'][number]['source'], string> = {
  'primary-keyword': 'کلمه کلیدی اصلی',
  'secondary-keyword': 'کلمه فرعی',
  'content-type': 'نوع محتوا',
  goal: 'هدف محتوا',
  brand: 'نام برند',
};

export function IntentCard({ intent }: IntentCardProps) {
  const [traceOpen, setTraceOpen] = useState(false);

  return (
    <SectionShell
      id="sec-intent"
      index={1}
      title="قصد جست‌وجوی احتمالی"
      subtitle="تشخیص قاعده‌مند بر اساس عبارت‌های کلمه کلیدی، نوع محتوا و هدف انتخابی"
      badge={
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface-subtle text-ink-muted border border-border-warm">
          {intent.confidenceLabel}
        </span>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-soft border border-amber-300 text-accent-hover text-sm font-bold">
            {intent.primaryLabel}
          </span>
          {intent.secondaryLabel && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface-subtle border border-border-warm text-ink-secondary text-xs font-medium">
              ثانویه: {intent.secondaryLabel}
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-surface-subtle/70 border border-border-warm p-3.5">
            <h3 className="text-xs font-bold text-ink mb-1">تحلیل قصد کاربر</h3>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
              {intent.explanation}
            </p>
          </div>
          <div className="rounded-xl bg-surface-subtle/70 border border-border-warm p-3.5">
            <h3 className="text-xs font-bold text-ink mb-1">انتظار اصلی در صفحه</h3>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
              {intent.readerExpectation}
            </p>
          </div>
        </div>

        {intent.mismatchWarning && (
          <div
            role="alert"
            className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-xs font-bold text-amber-950">هشدار عدم انطباق قصد و قالب</h3>
              <p className="text-xs sm:text-sm text-amber-900 mt-0.5 leading-relaxed">
                {intent.mismatchWarning}
              </p>
            </div>
          </div>
        )}

        {/* Transparent Rule Trace */}
        <div className="rounded-xl border border-border-warm overflow-hidden">
          <button
            type="button"
            aria-expanded={traceOpen}
            onClick={() => setTraceOpen((prev) => !prev)}
            className="w-full px-3.5 py-2.5 bg-surface flex items-center justify-between text-xs font-semibold text-ink-secondary hover:bg-surface-subtle transition-colors no-print"
          >
            <span className="inline-flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              چرا این قصد تشخیص داده شد؟ (مشاهده منطق و وزن قواعد)
            </span>
            {traceOpen ? (
              <ChevronUp className="w-4 h-4 text-ink-hint" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-ink-hint" aria-hidden="true" />
            )}
          </button>

          {traceOpen && (
            <div className="p-3.5 border-t border-border-warm bg-canvas/60 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(intent.scores) as Array<keyof typeof intent.scores>).map((key) => (
                  <div
                    key={key}
                    className={`rounded-lg border px-2.5 py-2 text-center ${
                      key === intent.primary
                        ? 'bg-accent-soft border-amber-300'
                        : 'bg-surface border-border-warm'
                    }`}
                  >
                    <span className="block text-[10px] text-ink-muted truncate">
                      {INTENT_LABELS[key].split(' ')[0]}
                    </span>
                    <span className="block text-sm font-bold text-ink tabular-nums mt-0.5">
                      {toPersianDigits(intent.scores[key])}
                    </span>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead>
                    <tr className="border-b border-border-warm text-ink-hint">
                      <th className="py-1.5 pe-3 font-medium text-start">منبع</th>
                      <th className="py-1.5 px-3 font-medium text-start">نشانه</th>
                      <th className="py-1.5 px-3 font-medium text-start">قصد</th>
                      <th className="py-1.5 ps-3 font-medium text-end">وزن</th>
                    </tr>
                  </thead>
                  <tbody>
                    {intent.matchedSignals.map((sig, idx) => (
                      <tr key={`${sig.term}-${idx}`} className="border-b border-border-warm/60 last:border-b-0">
                        <td className="py-1.5 pe-3 text-ink-muted whitespace-nowrap">
                          {SOURCE_LABELS[sig.source]}
                        </td>
                        <td className="py-1.5 px-3 font-medium text-ink">{sig.term}</td>
                        <td className="py-1.5 px-3 text-ink-secondary whitespace-nowrap">
                          {INTENT_LABELS[sig.intent].split(' ')[0]}
                        </td>
                        <td className="py-1.5 ps-3 text-end tabular-nums font-semibold text-accent-hover">
                          +{toPersianDigits(sig.weight)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
