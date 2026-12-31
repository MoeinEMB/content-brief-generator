import type { ReactNode } from 'react';
import { toPersianDigits } from '../core/normalize';

interface SectionShellProps {
  id: string;
  index: number;
  title: ReactNode;
  subtitle?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  edited?: boolean;
  children: ReactNode;
}

export function SectionShell({
  id,
  index,
  title,
  subtitle,
  badge,
  actions,
  edited,
  children,
}: SectionShellProps) {
  const indexStr = String(index).padStart(2, '0');

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="paper-card rounded-2xl p-5 sm:p-6 transition-shadow"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-border-warm">
        <div className="flex items-start gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="font-mono text-xs font-medium tabular-nums text-accent bg-accent-soft border border-amber-200/90 rounded-md px-2 py-1 mt-0.5 shrink-0"
          >
            {indexStr}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={`${id}-heading`}
                className="text-base sm:text-lg font-bold text-ink leading-snug"
              >
                {title}
              </h2>
              {badge}
              {edited && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-accent-hover border border-amber-200 no-print">
                  ویرایش‌شده
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0 no-print">{actions}</div>}
      </header>
      <div>{children}</div>
      <span className="sr-only">بخش {toPersianDigits(index)}</span>
    </section>
  );
}
