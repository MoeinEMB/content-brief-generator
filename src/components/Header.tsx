import { BookOpen, FolderOpen, Printer, ShieldCheck } from 'lucide-react';
import { toPersianDigits } from '../core/normalize';

interface HeaderProps {
  savedDraftCount: number;
  onOpenTemplates: () => void;
  onOpenDrafts: () => void;
  onPrint: () => void;
}

export function Header({
  savedDraftCount,
  onOpenTemplates,
  onOpenDrafts,
  onPrint,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-md border-b border-border-warm no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shrink-0 shadow-xs"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="3" width="16" height="18" rx="3" fill="#FAF9F6" />
              <rect x="7.5" y="7.5" width="9" height="2" rx="1" fill="#B45309" />
              <rect x="7.5" y="11.5" width="6.5" height="1.8" rx="0.9" fill="#D97706" />
              <rect x="7.5" y="15.2" width="9" height="1.6" rx="0.8" fill="#A8A29E" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-ink truncate">
                بریف‌ساز محتوا
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-accent-soft text-accent-hover border border-amber-200">
                <ShieldCheck className="w-3.5 h-3.5 text-accent-bright" aria-hidden="true" />
                قاعده‌مند · آفلاین · بدون API
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-ink-hint truncate">
              میز کار ساختارمند استراتژی محتوا و سندساز سئو
            </p>
          </div>
        </div>

        <nav aria-label="ابزارهای بالای صفحه" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
          >
            <BookOpen className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">قالب‌های نمونه</span>
            <span className="sm:hidden">قالب‌ها</span>
          </button>

          <button
            type="button"
            onClick={onOpenDrafts}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
          >
            <FolderOpen className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">پیش‌نویس‌ها</span>
            {savedDraftCount > 0 && (
              <span className="tabular-nums text-[11px] font-semibold px-1.5 py-0.2 rounded-full bg-accent-tint text-accent-hover">
                {toPersianDigits(savedDraftCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-surface border border-border-warm text-ink-secondary hover:bg-surface-subtle hover:border-border-strong transition-colors"
            title="چاپ یا ذخیره PDF"
          >
            <Printer className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            <span>چاپ / PDF</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
