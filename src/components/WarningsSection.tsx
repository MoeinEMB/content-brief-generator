import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import type { ClaimWarning, WarningSeverity } from '../core/types';
import { SectionShell } from './SectionShell';

interface WarningsSectionProps {
  warnings: ClaimWarning[];
}

const SEVERITY_STYLES: Record<
  WarningSeverity,
  { container: string; badge: string; label: string; Icon: typeof AlertTriangle }
> = {
  high: {
    container: 'bg-red-50/70 border-red-200',
    badge: 'bg-red-100 text-red-900 border-red-200',
    label: 'اولویت بالا',
    Icon: AlertOctagon,
  },
  medium: {
    container: 'bg-amber-50/80 border-amber-300',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    label: 'اولویت متوسط',
    Icon: AlertTriangle,
  },
  info: {
    container: 'bg-stone-50 border-stone-200',
    badge: 'bg-stone-200/80 text-stone-800 border-stone-300',
    label: 'یادآوری تحریری',
    Icon: Info,
  },
};

export function WarningsSection({ warnings }: WarningsSectionProps) {
  return (
    <SectionShell
      id="sec-warnings"
      index={9}
      title="هشدار درباره ادعاهای نیازمند منبع"
      subtitle="تشخیص خودکار نشانه‌های YMYL، ادعاهای مطلق، قیمت/زمان حساس و تعارض با نکات ممنوع."
    >
      <div className="space-y-3">
        {warnings.map((warning) => {
          const style = SEVERITY_STYLES[warning.severity];
          const Icon = style.Icon;
          return (
            <article
              key={warning.id}
              className={`rounded-xl border p-4 space-y-2 ${style.container}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <h3 className="text-xs sm:text-sm font-bold text-ink">{warning.title}</h3>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}
                >
                  {style.label}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                {warning.description}
              </p>

              {warning.matchedTerms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-ink-muted">نشانه‌های دیده‌شده:</span>
                  {warning.matchedTerms.map((term) => (
                    <span
                      key={term}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/80 border border-border-warm text-ink"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs text-ink font-medium pt-1 border-t border-black/5">
                اقدام پیشنهادی: <span className="font-normal text-ink-secondary">{warning.action}</span>
              </p>
            </article>
          );
        })}
      </div>
    </SectionShell>
  );
}
