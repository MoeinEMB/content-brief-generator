import { useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
import { briefToJson, briefToMarkdown } from '../core/markdown';
import { toPersianDigits } from '../core/normalize';
import {
  CONTENT_GOAL_MAP,
  CONTENT_TYPE_MAP,
  type ContentBrief,
} from '../core/types';
import { ChecklistSection } from './ChecklistSection';
import { CtaSection } from './CtaSection';
import { EeatSection } from './EeatSection';
import { ExportToolbar, type CanvasViewMode } from './ExportToolbar';
import { FaqSection } from './FaqSection';
import { IntentCard } from './IntentCard';
import { InternalLinksSection } from './InternalLinksSection';
import { MetadataSection } from './MetadataSection';
import { OutlineSectionView } from './OutlineSection';
import { WarningsSection } from './WarningsSection';

interface BriefCanvasProps {
  brief: ContentBrief;
  viewMode: CanvasViewMode;
  copied: boolean;
  includeFrontmatter: boolean;
  autoSavedLabel: string;
  onViewModeChange: (mode: CanvasViewMode) => void;
  onToggleFrontmatter: () => void;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onSaveDraft: () => void;
  onRegenerate: () => void;
  onUpdateBrief: (sectionKey: string, updater: (prev: ContentBrief) => ContentBrief) => void;
}

export function BriefCanvas({
  brief,
  viewMode,
  copied,
  includeFrontmatter,
  autoSavedLabel,
  onViewModeChange,
  onToggleFrontmatter,
  onCopyMarkdown,
  onDownloadMarkdown,
  onDownloadJson,
  onSaveDraft,
  onRegenerate,
  onUpdateBrief,
}: BriefCanvasProps) {
  const markdownText = useMemo(
    () => briefToMarkdown(brief, { includeFrontmatter }),
    [brief, includeFrontmatter]
  );

  const jsonText = useMemo(() => briefToJson(brief), [brief]);

  const typeMeta = CONTENT_TYPE_MAP[brief.input.contentType];
  const goalMeta = CONTENT_GOAL_MAP[brief.input.goal];
  const editedSet = new Set(brief.editedSections);

  return (
    <div className="space-y-4 min-w-0">
      <ExportToolbar
        viewMode={viewMode}
        copied={copied}
        includeFrontmatter={includeFrontmatter}
        editedCount={brief.editedSections.length}
        onViewModeChange={onViewModeChange}
        onToggleFrontmatter={onToggleFrontmatter}
        onCopyMarkdown={onCopyMarkdown}
        onDownloadMarkdown={onDownloadMarkdown}
        onDownloadJson={onDownloadJson}
        onSaveDraft={onSaveDraft}
        onRegenerate={onRegenerate}
      />

      {/* Document Masthead */}
      <div className="paper-card rounded-2xl p-5 sm:p-6 border-s-4 border-s-accent">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-accent-soft text-accent-hover border border-amber-200">
                {typeMeta.label}
              </span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink-secondary border border-border-warm">
                هدف: {goalMeta.label}
              </span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink-secondary border border-border-warm tabular-nums">
                {toPersianDigits(brief.outline.totalWords)} کلمه
              </span>
              {brief.input.brandName && (
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink-secondary border border-border-warm">
                  برند: {brief.input.brandName}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-ink leading-snug break-words">
              بریف محتوایی: {brief.input.primaryKeyword}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              مخاطب: <span className="text-ink-secondary font-medium">{brief.input.targetAudience}</span>
              <span className="mx-2 text-border-strong">·</span>
              لحن: <span className="text-ink-secondary font-medium">{brief.input.tone}</span>
            </p>
          </div>
          <div className="text-[11px] text-ink-hint shrink-0 no-print">
            {autoSavedLabel}
          </div>
        </div>

        {/* Honest Transparency Notice */}
        <div className="mt-4 pt-3.5 border-t border-border-warm flex items-start gap-2 text-xs text-ink-muted leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
          <p>{brief.disclaimer}</p>
        </div>
      </div>

      {/* View Switch */}
      {viewMode === 'document' && (
        <div className="space-y-4">
          <IntentCard intent={brief.intent} />

          <MetadataSection
            primaryKeyword={brief.input.primaryKeyword}
            brandName={brief.input.brandName}
            metadata={brief.metadata}
            edited={editedSet.has('metadata')}
            onChange={(nextMeta) =>
              onUpdateBrief('metadata', (prev) => ({ ...prev, metadata: nextMeta }))
            }
          />

          <OutlineSectionView
            outline={brief.outline}
            targetWordCount={brief.input.targetWordCount}
            edited={editedSet.has('outline')}
            onChange={(nextOutline) =>
              onUpdateBrief('outline', (prev) => ({ ...prev, outline: nextOutline }))
            }
          />

          <FaqSection
            faqs={brief.faqs}
            edited={editedSet.has('faqs')}
            onChange={(nextFaqs) =>
              onUpdateBrief('faqs', (prev) => ({ ...prev, faqs: nextFaqs }))
            }
          />

          <EeatSection
            items={brief.eeat}
            edited={editedSet.has('eeat')}
            onChange={(nextEeat) =>
              onUpdateBrief('eeat', (prev) => ({ ...prev, eeat: nextEeat }))
            }
          />

          <InternalLinksSection
            links={brief.internalLinks}
            outlineSections={brief.outline.sections}
            edited={editedSet.has('links')}
            onChange={(nextLinks) =>
              onUpdateBrief('links', (prev) => ({ ...prev, internalLinks: nextLinks }))
            }
          />

          <CtaSection
            ctas={brief.ctas}
            edited={editedSet.has('ctas')}
            onChange={(nextCtas) =>
              onUpdateBrief('ctas', (prev) => ({ ...prev, ctas: nextCtas }))
            }
          />

          <ChecklistSection
            items={brief.checklist}
            edited={editedSet.has('checklist')}
            onChange={(nextChecklist) =>
              onUpdateBrief('checklist', (prev) => ({ ...prev, checklist: nextChecklist }))
            }
          />

          <WarningsSection warnings={brief.warnings} />

          {/* Document Footer */}
          <footer className="paper-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-ink-secondary">اسکیماهای پیشنهادی:</span>
              {brief.suggestedSchemas.map((schema) => (
                <code
                  key={schema}
                  dir="ltr"
                  className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-subtle border border-border-warm text-ink-secondary"
                >
                  {schema}
                </code>
              ))}
            </div>
            <span className="text-[11px] text-ink-hint">
              نسخه اسکیما: <span className="font-mono">{brief.schemaVersion}</span>
            </span>
          </footer>
        </div>
      )}

      {viewMode === 'markdown' && (
        <div className="paper-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-surface-subtle border-b border-border-warm flex items-center justify-between text-xs text-ink-muted">
            <span className="font-semibold text-ink-secondary">خروجی Markdown آماده کپی</span>
            <span className="font-mono text-[11px]" dir="ltr">
              UTF-8 · .md
            </span>
          </div>
          <pre
            dir="rtl"
            className="p-4 sm:p-5 text-xs sm:text-[13px] leading-7 font-mono text-ink whitespace-pre-wrap break-words overflow-x-auto bg-surface"
          >
            {markdownText}
          </pre>
        </div>
      )}

      {viewMode === 'json' && (
        <div className="paper-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-surface-subtle border-b border-border-warm flex items-center justify-between text-xs text-ink-muted">
            <span className="font-semibold text-ink-secondary">خروجی ساختاریافته JSON</span>
            <span className="font-mono text-[11px]" dir="ltr">
              schemaVersion: {brief.schemaVersion}
            </span>
          </div>
          <pre
            dir="ltr"
            className="p-4 sm:p-5 text-xs leading-6 font-mono text-ink whitespace-pre overflow-x-auto bg-surface text-left"
          >
            {jsonText}
          </pre>
        </div>
      )}
    </div>
  );
}
