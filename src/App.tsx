import { useCallback, useEffect, useState } from 'react';
import { BriefCanvas } from './components/BriefCanvas';
import { BriefForm } from './components/BriefForm';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DraftsDrawer, type DrawerTab } from './components/DraftsDrawer';
import type { CanvasViewMode } from './components/ExportToolbar';
import { Header } from './components/Header';
import { Toast, type ToastMessage } from './components/Toast';
import {
  BRIEF_TEMPLATES,
  briefToJson,
  briefToMarkdown,
  buildExportFilename,
  generateContentBrief,
  validateBriefInput,
  type BriefInput,
  type BriefTemplate,
  type ContentBrief,
  type SavedDraft,
} from './core';
import {
  deleteDraftEntry,
  loadActiveBrief,
  loadSavedDrafts,
  saveActiveBrief,
  saveDraftEntry,
} from './state/storage';

const BLANK_INPUT: BriefInput = {
  primaryKeyword: '',
  secondaryKeywords: [],
  contentType: 'guide',
  targetAudience: '',
  goal: 'educate',
  tone: 'حرفه‌ای و صمیمی',
  targetWordCount: 1600,
  brandName: '',
  mandatoryPoints: [],
  forbiddenPoints: [],
};

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getInitialBrief(): ContentBrief {
  const stored = loadActiveBrief();
  if (stored) {
    return stored;
  }
  return generateContentBrief(BRIEF_TEMPLATES[0].input);
}

export function App() {
  const [activeBrief, setActiveBrief] = useState<ContentBrief>(() => getInitialBrief());
  const [formInput, setFormInput] = useState<BriefInput>(() => activeBrief.input);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>(() => loadSavedDrafts());
  const [viewMode, setViewMode] = useState<CanvasViewMode>('document');
  const [mobilePane, setMobilePane] = useState<'form' | 'canvas'>('canvas');
  const [includeFrontmatter, setIncludeFrontmatter] = useState(true);
  const [copied, setCopied] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('templates');
  const [storageAvailable] = useState(() => {
    try {
      const testKey = '__cbg_probe__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  });
  const autoSavedLabel = storageAvailable
    ? 'ذخیره خودکار در مرورگر'
    : 'ذخیره محلی در دسترس نیست';
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingAction, setPendingAction] = useState<
    | { kind: 'regenerate' }
    | { kind: 'template'; template: BriefTemplate }
    | { kind: 'draft'; draft: SavedDraft }
    | null
  >(null);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist active brief to browser localStorage on change
  useEffect(() => {
    if (storageAvailable) {
      saveActiveBrief(activeBrief);
    }
  }, [activeBrief, storageAvailable]);

  const applyGeneratedBrief = useCallback(
    (input: BriefInput, message: string) => {
      const next = generateContentBrief(input);
      setActiveBrief(next);
      setFormInput(next.input);
      setFormErrors({});
      setViewMode('document');
      setMobilePane('canvas');
      showToast(message, 'success');
    },
    [showToast]
  );

  const handleSubmitForm = () => {
    const validation = validateBriefInput(formInput);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      showToast('لطفاً خطاهای فرم ورودی را بررسی کنید.', 'info');
      return;
    }
    setFormErrors({});
    if (activeBrief.editedSections.length > 0) {
      setPendingAction({ kind: 'regenerate' });
      return;
    }
    applyGeneratedBrief(formInput, 'بریف جدید با موفقیت تولید شد.');
  };

  const handleSelectTemplate = (template: BriefTemplate) => {
    setDrawerOpen(false);
    if (activeBrief.editedSections.length > 0) {
      setPendingAction({ kind: 'template', template });
      return;
    }
    applyGeneratedBrief(template.input, `قالب «${template.industry}» بارگذاری شد.`);
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    setDrawerOpen(false);
    if (activeBrief.editedSections.length > 0) {
      setPendingAction({ kind: 'draft', draft });
      return;
    }
    setActiveBrief(draft.brief);
    setFormInput(draft.brief.input);
    setFormErrors({});
    setViewMode('document');
    setMobilePane('canvas');
    showToast(`پیش‌نویس «${draft.title}» بازیابی شد.`, 'success');
  };

  const handleConfirmPending = () => {
    if (!pendingAction) {
      return;
    }
    if (pendingAction.kind === 'regenerate') {
      applyGeneratedBrief(formInput, 'بریف تازه از روی ورودی‌های فرم ساخته شد.');
    } else if (pendingAction.kind === 'template') {
      applyGeneratedBrief(
        pendingAction.template.input,
        `قالب «${pendingAction.template.industry}» بارگذاری شد.`
      );
    } else if (pendingAction.kind === 'draft') {
      setActiveBrief(pendingAction.draft.brief);
      setFormInput(pendingAction.draft.brief.input);
      setFormErrors({});
      setViewMode('document');
      setMobilePane('canvas');
      showToast(`پیش‌نویس «${pendingAction.draft.title}» بازیابی شد.`, 'success');
    }
    setPendingAction(null);
  };

  const handleUpdateBrief = useCallback(
    (sectionKey: string, updater: (prev: ContentBrief) => ContentBrief) => {
      setActiveBrief((prev) => {
        const updated = updater(prev);
        const editedSections = prev.editedSections.includes(sectionKey)
          ? prev.editedSections
          : [...prev.editedSections, sectionKey];
        return {
          ...updated,
          editedSections,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const handleCopyMarkdown = async () => {
    const md = briefToMarkdown(activeBrief, { includeFrontmatter });
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      showToast('خروجی Markdown در کلیپ‌بورد کپی شد.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = md;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        showToast('خروجی Markdown کپی شد.', 'success');
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        showToast('کپی خودکار ممکن نشد؛ می‌توانید از تب Markdown متن را کپی کنید.', 'info');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownloadMarkdown = () => {
    const md = briefToMarkdown(activeBrief, { includeFrontmatter });
    const filename = buildExportFilename(activeBrief.input.primaryKeyword, 'md');
    downloadTextFile(filename, md, 'text/markdown;charset=utf-8');
    showToast(`فایل ${filename} دانلود شد.`, 'success');
  };

  const handleDownloadJson = () => {
    const json = briefToJson(activeBrief);
    const filename = buildExportFilename(activeBrief.input.primaryKeyword, 'json');
    downloadTextFile(filename, json, 'application/json;charset=utf-8');
    showToast(`فایل ${filename} دانلود شد.`, 'success');
  };

  const handleSaveDraft = () => {
    const result = saveDraftEntry(activeBrief);
    setSavedDrafts(result.drafts);
    if (result.saved) {
      showToast('پیش‌نویس در مرورگر ذخیره شد.', 'success');
    } else {
      showToast('ذخیره‌سازی در مرورگر انجام نشد.', 'info');
    }
  };

  const handleDeleteDraft = (draftId: string) => {
    const remaining = deleteDraftEntry(draftId);
    setSavedDrafts(remaining);
    showToast('پیش‌نویس حذف شد.', 'info');
  };

  const handleResetForm = () => {
    setFormInput(BLANK_INPUT);
    setFormErrors({});
    setMobilePane('form');
    showToast('فرم برای نوشتن بریف جدید پاک شد.', 'info');
  };

  const pendingMessage =
    pendingAction?.kind === 'regenerate'
      ? 'در بریف فعلی ویرایش دستی انجام داده‌اید. بازتولید از روی فرم، تغییرات دستی داخل بوم سند را جایگزین می‌کند.'
      : pendingAction?.kind === 'template'
        ? `با بارگذاری قالب «${pendingAction.template.title}»، ویرایش‌های دستی فعلی جایگزین می‌شوند. در صورت نیاز ابتدا پیش‌نویس را ذخیره کنید.`
        : 'با بازیابی این پیش‌نویس، ویرایش‌های دستی فعلی جایگزین می‌شوند.';

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        savedDraftCount={savedDrafts.length}
        onOpenTemplates={() => {
          setDrawerTab('templates');
          setDrawerOpen(true);
        }}
        onOpenDrafts={() => {
          setDrawerTab('drafts');
          setDrawerOpen(true);
        }}
        onPrint={() => window.print()}
      />

      {/* Mobile Pane Switcher */}
      <div className="lg:hidden sticky top-16 z-20 bg-canvas/95 backdrop-blur-md border-b border-border-warm px-4 py-2 no-print">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-surface-subtle p-1 border border-border-warm">
          <button
            type="button"
            onClick={() => setMobilePane('form')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mobilePane === 'form'
                ? 'bg-surface text-ink shadow-xs border border-border-warm'
                : 'text-ink-muted'
            }`}
          >
            فرم ورودی‌ها
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('canvas')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mobilePane === 'canvas'
                ? 'bg-surface text-ink shadow-xs border border-border-warm'
                : 'text-ink-muted'
            }`}
          >
            بریف تولیدشده
          </button>
        </div>
      </div>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 print-only-full">
        <div className="grid lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[410px_minmax(0,1fr)] gap-6 items-start">
          {/* Structured Input Workbench */}
          <aside
            aria-label="فرم تنظیم ورودی‌های بریف"
            className={`${
              mobilePane === 'form' ? 'block' : 'hidden'
            } lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pe-1 no-print`}
          >
            <BriefForm
              input={formInput}
              errors={formErrors}
              onChange={setFormInput}
              onSubmit={handleSubmitForm}
              onResetForm={handleResetForm}
              onOpenTemplates={() => {
                setDrawerTab('templates');
                setDrawerOpen(true);
              }}
            />
          </aside>

          {/* Live Editable Editorial Document Canvas */}
          <section
            aria-label="بوم بریف محتوایی"
            className={`${mobilePane === 'canvas' ? 'block' : 'hidden'} lg:block min-w-0`}
          >
            <BriefCanvas
              brief={activeBrief}
              viewMode={viewMode}
              copied={copied}
              includeFrontmatter={includeFrontmatter}
              autoSavedLabel={autoSavedLabel}
              onViewModeChange={setViewMode}
              onToggleFrontmatter={() => setIncludeFrontmatter((prev) => !prev)}
              onCopyMarkdown={handleCopyMarkdown}
              onDownloadMarkdown={handleDownloadMarkdown}
              onDownloadJson={handleDownloadJson}
              onSaveDraft={handleSaveDraft}
              onRegenerate={() => {
                if (activeBrief.editedSections.length > 0) {
                  setPendingAction({ kind: 'regenerate' });
                } else {
                  applyGeneratedBrief(formInput, 'بریف مجدداً تولید شد.');
                }
              }}
              onUpdateBrief={handleUpdateBrief}
            />
          </section>
        </div>
      </main>

      <footer className="border-t border-border-warm py-4 px-4 sm:px-6 text-center text-xs text-ink-hint no-print">
        <span>
          Content Brief Generator · ساخته‌شده با TypeScript و منطق قاعده‌مند شفاف (بدون کلید API و بدون داده ساختگی گوگل) · مجوز MIT
        </span>
      </footer>

      <DraftsDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        drafts={savedDrafts}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        onSelectTemplate={handleSelectTemplate}
        onLoadDraft={handleLoadDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title="جایگزین کردن ویرایش‌های دستی؟"
        description={pendingMessage}
        confirmLabel="ادامه و جایگزین کردن"
        onConfirm={handleConfirmPending}
        onCancel={() => setPendingAction(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}
