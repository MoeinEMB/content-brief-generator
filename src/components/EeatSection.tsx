import { Plus, Trash2 } from 'lucide-react';
import { EEAT_LABELS, type EeatCategory, type EeatItem } from '../core/types';
import { toPersianDigits } from '../core/normalize';
import { SectionShell } from './SectionShell';

interface EeatSectionProps {
  items: EeatItem[];
  edited: boolean;
  onChange: (next: EeatItem[]) => void;
}

const BADGE_CLASS: Record<EeatCategory, string> = {
  experience: 'bg-amber-50 text-amber-900 border-amber-200',
  expertise: 'bg-stone-100 text-stone-800 border-stone-300',
  authoritativeness: 'bg-orange-50 text-orange-900 border-orange-200',
  trustworthiness: 'bg-emerald-50 text-emerald-900 border-emerald-200',
};

export function EeatSection({ items, edited, onChange }: EeatSectionProps) {
  const completedCount = items.filter((item) => item.completed).length;

  const addItem = () => {
    onChange([
      ...items,
      {
        id: `eeat-custom-${Date.now()}`,
        category: 'experience',
        categoryLabel: EEAT_LABELS.experience,
        recommendation: 'نکته یا منبع اختصاصی که نویسنده باید به متن اضافه کند.',
        evidenceExample: 'مثال: تصویر اختصاصی، نقل‌قول کارشناس داخلی یا لینک به مستند رسمی.',
        completed: false,
      },
    ]);
  };

  return (
    <SectionShell
      id="sec-eeat"
      index={5}
      title="نکات E-E-A-T و شواهد نویسنده"
      subtitle="منابع، تجربه‌های واقعی و نشانه‌های اعتباری که متن را از محتوای عمومی متمایز می‌کنند."
      edited={edited}
      badge={
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface-subtle text-ink-muted border border-border-warm tabular-nums">
          {toPersianDigits(completedCount)} از {toPersianDigits(items.length)} جمع‌آوری شده
        </span>
      }
      actions={
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle hover:bg-accent-soft border border-border-warm hover:border-amber-300 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-accent-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          افزودن مورد
        </button>
      }
    >
      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl border p-3.5 transition-colors ${
              item.completed
                ? 'bg-emerald-50/40 border-emerald-200'
                : 'bg-surface border-border-warm'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() =>
                    onChange(
                      items.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, completed: !entry.completed }
                          : entry
                      )
                    )
                  }
                  className="w-4 h-4 rounded accent-accent shrink-0"
                />
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${BADGE_CLASS[item.category]}`}
                >
                  {item.categoryLabel}
                </span>
              </label>

              <button
                type="button"
                onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}
                aria-label={`حذف مورد ${item.categoryLabel}`}
                className="p-1 text-ink-hint hover:text-red-700 rounded no-print"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5 ps-6">
              <textarea
                rows={2}
                value={item.recommendation}
                onChange={(e) =>
                  onChange(
                    items.map((entry) =>
                      entry.id === item.id
                        ? { ...entry, recommendation: e.target.value }
                        : entry
                    )
                  )
                }
                aria-label="توصیه E-E-A-T"
                className={`inline-edit-input text-xs sm:text-sm font-medium leading-relaxed resize-y ${
                  item.completed ? 'line-through text-ink-muted' : 'text-ink'
                }`}
              />
              <div className="flex items-start gap-1.5">
                <span className="text-[11px] font-medium text-ink-hint mt-1.5 shrink-0">
                  نمونه سند:
                </span>
                <input
                  type="text"
                  value={item.evidenceExample}
                  onChange={(e) =>
                    onChange(
                      items.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, evidenceExample: e.target.value }
                          : entry
                      )
                    )
                  }
                  aria-label="نمونه سند یا تجربه"
                  className="inline-edit-input text-xs text-ink-muted"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
