import type { CtaItem } from '../core/types';
import { SectionShell } from './SectionShell';

interface CtaSectionProps {
  ctas: CtaItem[];
  edited: boolean;
  onChange: (next: CtaItem[]) => void;
}

export function CtaSection({ ctas, edited, onChange }: CtaSectionProps) {
  return (
    <SectionShell
      id="sec-cta"
      index={7}
      title="پیشنهاد فراخوان به اقدام (CTA)"
      subtitle="متناسب با هدف اصلی محتوا، لحن و نام برند شما."
      edited={edited}
    >
      <div className="grid md:grid-cols-2 gap-3.5">
        {ctas.map((cta) => {
          const isPrimary = cta.kind === 'primary';
          return (
            <div
              key={cta.id}
              className={`rounded-xl border p-4 space-y-2.5 ${
                isPrimary
                  ? 'bg-accent-soft/60 border-amber-300'
                  : 'bg-surface border-border-warm'
              }`}
            >
              <span
                className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  isPrimary
                    ? 'bg-accent text-white'
                    : 'bg-surface-subtle text-ink-secondary border border-border-warm'
                }`}
              >
                {cta.kindLabel}
              </span>

              <div>
                <span className="block text-[11px] text-ink-hint px-1">متن پیشنهادی CTA</span>
                <input
                  type="text"
                  value={cta.copy}
                  onChange={(e) =>
                    onChange(
                      ctas.map((item) =>
                        item.id === cta.id ? { ...item, copy: e.target.value } : item
                      )
                    )
                  }
                  aria-label={`ویرایش متن ${cta.kindLabel}`}
                  className="inline-edit-input text-sm font-bold text-ink"
                />
              </div>

              <div>
                <span className="block text-[11px] text-ink-hint px-1">محل قرارگیری</span>
                <textarea
                  rows={2}
                  value={cta.placement}
                  onChange={(e) =>
                    onChange(
                      ctas.map((item) =>
                        item.id === cta.id ? { ...item, placement: e.target.value } : item
                      )
                    )
                  }
                  aria-label={`ویرایش محل قرارگیری ${cta.kindLabel}`}
                  className="inline-edit-input text-xs text-ink-secondary leading-relaxed resize-y"
                />
              </div>

              <div>
                <span className="block text-[11px] text-ink-hint px-1">نکته اجرایی</span>
                <input
                  type="text"
                  value={cta.microcopyTip}
                  onChange={(e) =>
                    onChange(
                      ctas.map((item) =>
                        item.id === cta.id ? { ...item, microcopyTip: e.target.value } : item
                      )
                    )
                  }
                  aria-label={`ویرایش نکته اجرایی ${cta.kindLabel}`}
                  className="inline-edit-input text-xs text-ink-muted"
                />
              </div>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
}
