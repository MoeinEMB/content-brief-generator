import { Plus, Trash2 } from 'lucide-react';
import type { InternalLinkItem, OutlineSection } from '../core/types';
import { SectionShell } from './SectionShell';

interface InternalLinksSectionProps {
  links: InternalLinkItem[];
  outlineSections: OutlineSection[];
  edited: boolean;
  onChange: (next: InternalLinkItem[]) => void;
}

export function InternalLinksSection({
  links,
  outlineSections,
  edited,
  onChange,
}: InternalLinksSectionProps) {
  const addLink = () => {
    onChange([
      ...links,
      {
        id: `link-custom-${Date.now()}`,
        targetPageType: 'صفحه مرتبط',
        anchorText: 'انکر تکست پیشنهادی',
        placementSection: outlineSections[0]?.heading ?? 'بدنه اصلی محتوا',
        reason: 'تقویت ارتباط موضوعی و راهنمایی کاربر به صفحه تکمیلی.',
      },
    ]);
  };

  return (
    <SectionShell
      id="sec-links"
      index={6}
      title="پیشنهاد لینک داخلی و Anchor Text"
      subtitle="محل پیشنهادی لینک‌ها به تیترهای واقعی ساختار همین بریف متصل شده است."
      edited={edited}
      actions={
        <button
          type="button"
          onClick={addLink}
          className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle hover:bg-accent-soft border border-border-warm hover:border-amber-300 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-accent-hover transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          افزودن لینک
        </button>
      }
    >
      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="rounded-xl border border-border-warm bg-canvas/50 p-3.5 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="grid sm:grid-cols-2 gap-2.5 flex-1">
                <div>
                  <span className="block text-[11px] font-medium text-ink-hint px-1 mb-0.5">
                    Anchor Text پیشنهادی
                  </span>
                  <input
                    type="text"
                    value={link.anchorText}
                    onChange={(e) =>
                      onChange(
                        links.map((item) =>
                          item.id === link.id ? { ...item, anchorText: e.target.value } : item
                        )
                      )
                    }
                    className="inline-edit-input text-xs sm:text-sm font-semibold text-accent-hover bg-surface border-border-warm/80"
                  />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-ink-hint px-1 mb-0.5">
                    نوع صفحه مقصد
                  </span>
                  <input
                    type="text"
                    value={link.targetPageType}
                    onChange={(e) =>
                      onChange(
                        links.map((item) =>
                          item.id === link.id
                            ? { ...item, targetPageType: e.target.value }
                            : item
                        )
                      )
                    }
                    className="inline-edit-input text-xs sm:text-sm text-ink bg-surface border-border-warm/80"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChange(links.filter((item) => item.id !== link.id))}
                aria-label={`حذف لینک ${link.anchorText}`}
                className="p-1.5 text-ink-hint hover:text-red-700 rounded no-print shrink-0 mt-4"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <div>
                <span className="block text-[11px] font-medium text-ink-hint px-1 mb-0.5">
                  محل قرارگیری در متن
                </span>
                <select
                  value={link.placementSection}
                  onChange={(e) =>
                    onChange(
                      links.map((item) =>
                        item.id === link.id
                          ? { ...item, placementSection: e.target.value }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-border-warm bg-surface px-2.5 py-1.5 text-xs text-ink-secondary focus:border-accent"
                >
                  {outlineSections.map((sec) => (
                    <option key={sec.id} value={sec.heading}>
                      {sec.heading}
                    </option>
                  ))}
                  {!outlineSections.some((sec) => sec.heading === link.placementSection) && (
                    <option value={link.placementSection}>{link.placementSection}</option>
                  )}
                </select>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-ink-hint px-1 mb-0.5">
                  هدف لینک
                </span>
                <input
                  type="text"
                  value={link.reason}
                  onChange={(e) =>
                    onChange(
                      links.map((item) =>
                        item.id === link.id ? { ...item, reason: e.target.value } : item
                      )
                    )
                  }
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
