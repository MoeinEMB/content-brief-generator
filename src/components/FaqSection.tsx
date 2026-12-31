import { Plus, Trash2 } from 'lucide-react';
import type { FaqItem } from '../core/types';
import { toPersianDigits } from '../core/normalize';
import { SectionShell } from './SectionShell';

interface FaqSectionProps {
  faqs: FaqItem[];
  edited: boolean;
  onChange: (next: FaqItem[]) => void;
}

export function FaqSection({ faqs, edited, onChange }: FaqSectionProps) {
  const addFaq = () => {
    onChange([
      ...faqs,
      {
        id: `faq-custom-${Date.now()}`,
        question: 'سؤال جدید مرتبط با دغدغه مخاطب؟',
        answerHint: 'جهت‌دهی کوتاه برای پاسخ دقیق و بدون اغراق.',
      },
    ]);
  };

  return (
    <SectionShell
      id="sec-faq"
      index={4}
      title="سؤال‌های پرتکرار مرتبط (FAQ)"
      subtitle="سؤال‌هایی که پاسخ روشن به آن‌ها هم به خواننده کمک می‌کند و هم برای اسکیما FAQ مناسب است."
      edited={edited}
      actions={
        <button
          type="button"
          onClick={addFaq}
          className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle hover:bg-accent-soft border border-border-warm hover:border-amber-300 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-accent-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          افزودن سؤال
        </button>
      }
    >
      <div className="space-y-2.5">
        {faqs.map((faq, idx) => (
          <div
            key={faq.id}
            className="rounded-xl border border-border-warm bg-canvas/50 p-3 flex items-start gap-2.5"
          >
            <span className="text-[11px] font-bold text-accent-hover bg-accent-soft border border-amber-200 rounded-md w-6 h-6 inline-flex items-center justify-center shrink-0 mt-1 tabular-nums">
              {toPersianDigits(idx + 1)}
            </span>
            <div className="flex-1 min-w-0 space-y-1">
              <input
                type="text"
                value={faq.question}
                onChange={(e) =>
                  onChange(
                    faqs.map((item) =>
                      item.id === faq.id ? { ...item, question: e.target.value } : item
                    )
                  )
                }
                aria-label={`ویرایش سؤال ${toPersianDigits(idx + 1)}`}
                className="inline-edit-input text-sm font-semibold text-ink"
              />
              <textarea
                rows={2}
                value={faq.answerHint}
                onChange={(e) =>
                  onChange(
                    faqs.map((item) =>
                      item.id === faq.id ? { ...item, answerHint: e.target.value } : item
                    )
                  )
                }
                aria-label={`ویرایش راهنمای پاسخ سؤال ${toPersianDigits(idx + 1)}`}
                className="inline-edit-input text-xs sm:text-sm text-ink-muted leading-relaxed resize-y"
              />
            </div>
            <button
              type="button"
              onClick={() => onChange(faqs.filter((item) => item.id !== faq.id))}
              aria-label={`حذف سؤال ${toPersianDigits(idx + 1)}`}
              className="p-1.5 text-ink-hint hover:text-red-700 rounded no-print shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
