import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CHECKLIST_LABELS, type ChecklistItem } from '../core/types';
import { toPersianDigits } from '../core/normalize';
import { SectionShell } from './SectionShell';

interface ChecklistSectionProps {
  items: ChecklistItem[];
  edited: boolean;
  onChange: (next: ChecklistItem[]) => void;
}

export function ChecklistSection({ items, edited, onChange }: ChecklistSectionProps) {
  const [newItemText, setNewItemText] = useState('');
  const checkedCount = items.filter((item) => item.checked).length;
  const percent = items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0;

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = newItemText.trim();
    if (!cleaned) {
      return;
    }
    onChange([
      ...items,
      {
        id: `chk-custom-${Date.now()}`,
        category: 'editorial',
        categoryLabel: CHECKLIST_LABELS.editorial,
        label: cleaned,
        checked: false,
        isCustom: true,
      },
    ]);
    setNewItemText('');
  };

  return (
    <SectionShell
      id="sec-checklist"
      index={8}
      title="چک‌لیست سئو و ویرایش پیش از انتشار"
      subtitle="نکات اجباری و خط قرمزهای برند به‌صورت خودکار به این چک‌لیست اضافه می‌شوند."
      edited={edited}
      badge={
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
          {toPersianDigits(checkedCount)} از {toPersianDigits(items.length)} ({toPersianDigits(percent)}٪)
        </span>
      }
    >
      <div className="space-y-4">
        {/* Progress Bar */}
        <div
          className="w-full h-2 rounded-full bg-surface-subtle border border-border-warm overflow-hidden"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="پیشرفت چک‌لیست سئو و ویرایش"
        >
          <div
            style={{ width: `${percent}%` }}
            className="h-full bg-emerald-600 transition-all duration-300"
          />
        </div>

        <ul className="space-y-1.5">
          {items.map((item) => (
            <li
              key={item.id}
              className={`rounded-xl border px-3 py-2.5 flex items-start justify-between gap-2 transition-colors ${
                item.checked
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-surface border-border-warm hover:bg-canvas'
              }`}
            >
              <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() =>
                    onChange(
                      items.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, checked: !entry.checked }
                          : entry
                      )
                    )
                  }
                  className="w-4 h-4 mt-0.5 rounded accent-emerald-700 shrink-0"
                />
                <span className="min-w-0">
                  <span
                    className={`block text-xs sm:text-sm leading-relaxed ${
                      item.checked ? 'line-through text-ink-muted' : 'text-ink'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="inline-block text-[10px] font-medium text-ink-hint mt-0.5">
                    {item.categoryLabel}
                  </span>
                </span>
              </label>

              {item.isCustom && (
                <button
                  type="button"
                  onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}
                  aria-label="حذف مورد سفارشی"
                  className="p-1 text-ink-hint hover:text-red-700 rounded no-print shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>

        <form onSubmit={handleAdd} className="flex gap-2 pt-1 no-print">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="افزودن مورد سفارشی به چک‌لیست..."
            aria-label="مورد جدید چک‌لیست"
            className="flex-1 min-w-0 rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-hint/70 focus:border-accent"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-surface-subtle hover:bg-accent-soft border border-border-warm hover:border-amber-300 px-3 py-2 text-xs font-semibold text-ink-secondary hover:text-accent-hover transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            افزودن
          </button>
        </form>
      </div>
    </SectionShell>
  );
}
