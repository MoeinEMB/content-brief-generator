import { CheckCircle2, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 no-print px-4 max-w-[92vw]"
    >
      <div
        className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-lg border whitespace-nowrap ${
          toast.tone === 'success'
            ? 'bg-ink text-white border-ink'
            : 'bg-surface text-ink border-border-strong'
        }`}
      >
        {toast.tone === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
        ) : (
          <Info className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
