import {
  BookmarkPlus,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileText,
  RefreshCw,
} from 'lucide-react';

export type CanvasViewMode = 'document' | 'markdown' | 'json';

interface ExportToolbarProps {
  viewMode: CanvasViewMode;
  copied: boolean;
  includeFrontmatter: boolean;
  editedCount: number;
  onViewModeChange: (mode: CanvasViewMode) => void;
  onToggleFrontmatter: () => void;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onSaveDraft: () => void;
  onRegenerate: () => void;
}

export function ExportToolbar({
  viewMode,
  copied,
  includeFrontmatter,
  editedCount,
  onViewModeChange,
  onToggleFrontmatter,
  onCopyMarkdown,
  onDownloadMarkdown,
  onDownloadJson,
  onSaveDraft,
  onRegenerate,
}: ExportToolbarProps) {
  return (
    <div className="paper-card rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5 no-print">
      {/* View Mode Tabs */}
      <div
        role="tablist"
        aria-label="حالت نمایش بریف"
        className="inline-flex items-center rounded-xl bg-surface-subtle p-1 border border-border-warm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'document'}
          onClick={() => onViewModeChange('document')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            viewMode === 'document'
              ? 'bg-surface text-ink shadow-xs border border-border-warm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          سند ویرایش‌پذیر
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'markdown'}
          onClick={() => onViewModeChange('markdown')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            viewMode === 'markdown'
              ? 'bg-surface text-ink shadow-xs border border-border-warm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Code2 className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          Markdown
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'json'}
          onClick={() => onViewModeChange('json')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            viewMode === 'json'
              ? 'bg-surface text-ink shadow-xs border border-border-warm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          JSON
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {viewMode === 'markdown' && (
          <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-secondary px-2 py-1.5 rounded-lg bg-canvas border border-border-warm cursor-pointer">
            <input
              type="checkbox"
              checked={includeFrontmatter}
              onChange={onToggleFrontmatter}
              className="accent-accent"
            />
            Frontmatter
          </label>
        )}

        <button
          type="button"
          onClick={onCopyMarkdown}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors ${
            copied
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-accent border-accent text-white hover:bg-accent-hover'
          }`}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {copied ? 'کپی شد' : 'کپی Markdown'}
        </button>

        <button
          type="button"
          onClick={onDownloadMarkdown}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
          title="دانلود فایل Markdown"
        >
          <Download className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span dir="ltr" className="font-mono">.md</span>
        </button>

        <button
          type="button"
          onClick={onDownloadJson}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
          title="دانلود فایل JSON"
        >
          <Download className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span dir="ltr" className="font-mono">.json</span>
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
        >
          <BookmarkPlus className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span className="hidden sm:inline">ذخیره پیش‌نویس</span>
        </button>

        {editedCount > 0 && (
          <button
            type="button"
            onClick={onRegenerate}
            title="بازتولید بریف از روی ورودی‌های فرم"
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-accent-hover hover:bg-accent-soft transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">بازتولید</span>
          </button>
        )}
      </div>
    </div>
  );
}
