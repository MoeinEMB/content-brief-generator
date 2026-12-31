import { BookOpen, FolderOpen, Trash2, X } from 'lucide-react';
import { BRIEF_TEMPLATES } from '../core/templates';
import { toPersianDigits } from '../core/normalize';
import {
  CONTENT_TYPE_MAP,
  type BriefTemplate,
  type SavedDraft,
} from '../core/types';

export type DrawerTab = 'templates' | 'drafts';

interface DraftsDrawerProps {
  open: boolean;
  activeTab: DrawerTab;
  drafts: SavedDraft[];
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  onSelectTemplate: (template: BriefTemplate) => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (draftId: string) => void;
}

function formatSavedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function DraftsDrawer({
  open,
  activeTab,
  drafts,
  onTabChange,
  onClose,
  onSelectTemplate,
  onLoadDraft,
  onDeleteDraft,
}: DraftsDrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start no-print"
      role="dialog"
      aria-modal="true"
      aria-label={activeTab === 'templates' ? 'قالب‌های نمونه' : 'پیش‌نویس‌های ذخیره‌شده'}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="بستن پنل"
        onClick={onClose}
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
      />

      {/* Panel */}
      <aside className="relative z-10 w-full max-w-md bg-canvas border-e border-border-warm shadow-xl h-full flex flex-col">
        <div className="p-4 border-b border-border-warm bg-surface flex items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-surface-subtle p-1 border border-border-warm">
            <button
              type="button"
              onClick={() => onTabChange('templates')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'templates'
                  ? 'bg-surface text-ink shadow-xs border border-border-warm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              قالب‌های نمونه
            </button>
            <button
              type="button"
              onClick={() => onTabChange('drafts')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'drafts'
                  ? 'bg-surface text-ink shadow-xs border border-border-warm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              پیش‌نویس‌ها ({toPersianDigits(drafts.length)})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'templates' && (
            <>
              <p className="text-xs text-ink-muted leading-relaxed">
                یکی از قالب‌های آماده صنعت‌های مختلف را انتخاب کنید تا ورودی‌ها و ساختار نمونه فوراً بارگذاری شوند.
              </p>
              {BRIEF_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onSelectTemplate(template)}
                  className="w-full text-start paper-card rounded-xl p-4 hover:border-accent hover:bg-accent-soft/35 transition-colors space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-accent-hover">
                      {template.industry}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {template.badge && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-800 border border-red-200">
                          {template.badge}
                        </span>
                      )}
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-surface-subtle text-ink-secondary border border-border-warm">
                        {CONTENT_TYPE_MAP[template.input.contentType].shortLabel}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-ink leading-snug">
                    {template.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {template.description}
                  </p>
                </button>
              ))}
            </>
          )}

          {activeTab === 'drafts' && (
            <>
              <p className="text-xs text-ink-muted leading-relaxed">
                پیش‌نویس‌ها فقط در مرورگر همین دستگاه (<code className="font-mono text-[11px]">localStorage</code>) ذخیره می‌شوند و به هیچ سروری ارسال نمی‌شوند.
              </p>
              {drafts.length === 0 ? (
                <div className="paper-card rounded-xl p-6 text-center space-y-2">
                  <FolderOpen className="w-8 h-8 text-ink-hint/50 mx-auto" aria-hidden="true" />
                  <p className="text-sm font-semibold text-ink-secondary">
                    هنوز پیش‌نویسی ذخیره نشده است
                  </p>
                  <p className="text-xs text-ink-hint">
                    از دکمه «ذخیره پیش‌نویس» بالای بریف استفاده کنید تا نسخه دلخواهتان در مرورگر بماند.
                  </p>
                </div>
              ) : (
                drafts.map((draft) => (
                  <article
                    key={draft.id}
                    className="paper-card rounded-xl p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadDraft(draft)}
                        className="text-start flex-1 min-w-0"
                      >
                        <h3 className="text-sm font-bold text-ink hover:text-accent transition-colors truncate">
                          {draft.title}
                        </h3>
                        <p className="text-[11px] text-ink-hint mt-0.5 tabular-nums">
                          {formatSavedDate(draft.savedAt)} ·{' '}
                          {CONTENT_TYPE_MAP[draft.brief.input.contentType].shortLabel} ·{' '}
                          {toPersianDigits(draft.brief.outline.totalWords)} کلمه
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        aria-label={`حذف پیش‌نویس ${draft.title}`}
                        className="p-1.5 text-ink-hint hover:text-red-700 hover:bg-red-50 rounded-lg shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
