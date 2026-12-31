import { Plus, Trash2 } from 'lucide-react';
import { buildMetaOption, buildTitleOption } from '../core/metadata';
import { slugifyFilename, toPersianDigits } from '../core/normalize';
import type { BriefMetadataState, LengthStatus, SeoOption } from '../core/types';
import { SectionShell } from './SectionShell';

interface MetadataSectionProps {
  primaryKeyword: string;
  brandName: string;
  metadata: BriefMetadataState;
  edited: boolean;
  onChange: (next: BriefMetadataState) => void;
}

const STATUS_BADGE: Record<LengthStatus, { className: string; label: string }> = {
  ideal: {
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: 'مناسب',
  },
  acceptable: {
    className: 'bg-amber-50 text-amber-900 border-amber-300',
    label: 'نزدیک به سقف',
  },
  'too-short': {
    className: 'bg-stone-100 text-stone-700 border-stone-300',
    label: 'کوتاه',
  },
  'too-long': {
    className: 'bg-red-50 text-red-800 border-red-200',
    label: 'طولانی',
  },
};

export function MetadataSection({
  primaryKeyword,
  brandName,
  metadata,
  edited,
  onChange,
}: MetadataSectionProps) {
  const selectedTitle =
    metadata.titles.find((t) => t.id === metadata.selectedTitleId) ?? metadata.titles[0];
  const selectedMeta =
    metadata.metaDescriptions.find((m) => m.id === metadata.selectedMetaId) ??
    metadata.metaDescriptions[0];

  const updateTitle = (id: string, text: string) => {
    const nextTitles: SeoOption[] = metadata.titles.map((item) =>
      item.id === id ? buildTitleOption(item.id, item.angle, text) : item
    );
    onChange({ ...metadata, titles: nextTitles });
  };

  const updateMeta = (id: string, text: string) => {
    const nextMetas: SeoOption[] = metadata.metaDescriptions.map((item) =>
      item.id === id ? buildMetaOption(item.id, item.angle, text) : item
    );
    onChange({ ...metadata, metaDescriptions: nextMetas });
  };

  const addTitle = () => {
    const newId = `title-custom-${Date.now()}`;
    const newOption = buildTitleOption(newId, 'پیشنهاد سفارشی', primaryKeyword);
    onChange({
      ...metadata,
      titles: [...metadata.titles, newOption],
      selectedTitleId: newId,
    });
  };

  const addMeta = () => {
    const newId = `meta-custom-${Date.now()}`;
    const newOption = buildMetaOption(newId, 'توضیح سفارشی', `توضیح کوتاه و کاربردی درباره ${primaryKeyword}.`);
    onChange({
      ...metadata,
      metaDescriptions: [...metadata.metaDescriptions, newOption],
      selectedMetaId: newId,
    });
  };

  const previewSlug = slugifyFilename(primaryKeyword, 'page');

  return (
    <SectionShell
      id="sec-metadata"
      index={2}
      title={
        <>
          پیشنهادهای <bdi dir="ltr">Title</bdi> و <bdi dir="ltr">Meta Description</bdi>
        </>
      }
      subtitle="گزینه اصلی را انتخاب یا مستقیم ویرایش کنید؛ شمارش کاراکتر برآورد تقریبی است."
      edited={edited}
    >
      <div className="space-y-6">
        {/* SERP Visual Preview */}
        <div className="rounded-xl bg-canvas border border-border-warm p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-semibold text-ink-muted">
              پیش‌نمایش ظاهری نتیجه جست‌وجو (SERP Preview)
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface border border-border-warm text-ink-hint">
              شبیه‌سازی نمایش — نه رتبه واقعی گوگل
            </span>
          </div>
          <div className="rounded-lg bg-surface border border-border-warm/80 p-3.5 space-y-1">
            <div className="text-[11px] text-ink-hint flex items-center gap-1.5 truncate" dir="ltr">
              <span className="w-4 h-4 rounded-full bg-surface-subtle border border-border-warm inline-flex items-center justify-center text-[9px] font-bold text-accent shrink-0">
                {(brandName.trim()[0] || 'S').toUpperCase()}
              </span>
              <span className="truncate">
                example.ir › {previewSlug}
              </span>
            </div>
            <p className="text-base font-medium text-[#1A0DAB] leading-snug break-words">
              {selectedTitle?.text || 'عنوان سئو'}
            </p>
            <p className="text-xs sm:text-[13px] text-[#4D5156] leading-relaxed break-words">
              {selectedMeta?.text || 'توضیحات متا'}
            </p>
          </div>
        </div>

        {/* Titles */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-sm font-bold text-ink">عنوان‌های پیشنهادی (SEO Title)</h3>
            <button
              type="button"
              onClick={addTitle}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover no-print"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              افزودن عنوان
            </button>
          </div>
          <div className="space-y-2">
            {metadata.titles.map((item) => {
              const selected = item.id === selectedTitle?.id;
              const badge = STATUS_BADGE[item.status];
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    selected
                      ? 'bg-accent-soft/50 border-accent/60'
                      : 'bg-surface border-border-warm hover:border-border-strong'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-ink-secondary">
                      <input
                        type="radio"
                        name="selected-seo-title"
                        checked={selected}
                        onChange={() => onChange({ ...metadata, selectedTitleId: item.id })}
                        className="accent-accent"
                      />
                      <span>{item.angle}</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <span
                        title={item.statusNote}
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border tabular-nums ${badge.className}`}
                      >
                        {toPersianDigits(item.charCount)} کاراکتر · {badge.label}
                      </span>
                      {metadata.titles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextTitles = metadata.titles.filter((t) => t.id !== item.id);
                            onChange({
                              ...metadata,
                              titles: nextTitles,
                              selectedTitleId:
                                metadata.selectedTitleId === item.id
                                  ? nextTitles[0].id
                                  : metadata.selectedTitleId,
                            });
                          }}
                          aria-label={`حذف عنوان ${item.angle}`}
                          className="p-1 text-ink-hint hover:text-red-700 rounded no-print"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => updateTitle(item.id, e.target.value)}
                    aria-label={`ویرایش عنوان ${item.angle}`}
                    className="inline-edit-input text-sm font-medium text-ink"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Meta Descriptions */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-sm font-bold text-ink">توضیحات متا (Meta Description)</h3>
            <button
              type="button"
              onClick={addMeta}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover no-print"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              افزودن توضیح متا
            </button>
          </div>
          <div className="space-y-2">
            {metadata.metaDescriptions.map((item) => {
              const selected = item.id === selectedMeta?.id;
              const badge = STATUS_BADGE[item.status];
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    selected
                      ? 'bg-accent-soft/50 border-accent/60'
                      : 'bg-surface border-border-warm hover:border-border-strong'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-ink-secondary">
                      <input
                        type="radio"
                        name="selected-seo-meta"
                        checked={selected}
                        onChange={() => onChange({ ...metadata, selectedMetaId: item.id })}
                        className="accent-accent"
                      />
                      <span>{item.angle}</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <span
                        title={item.statusNote}
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border tabular-nums ${badge.className}`}
                      >
                        {toPersianDigits(item.charCount)} کاراکتر · {badge.label}
                      </span>
                      {metadata.metaDescriptions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextMetas = metadata.metaDescriptions.filter((m) => m.id !== item.id);
                            onChange({
                              ...metadata,
                              metaDescriptions: nextMetas,
                              selectedMetaId:
                                metadata.selectedMetaId === item.id
                                  ? nextMetas[0].id
                                  : metadata.selectedMetaId,
                            });
                          }}
                          aria-label={`حذف توضیح متا ${item.angle}`}
                          className="p-1 text-ink-hint hover:text-red-700 rounded no-print"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => updateMeta(item.id, e.target.value)}
                    aria-label={`ویرایش توضیح متا ${item.angle}`}
                    className="inline-edit-input text-xs sm:text-sm text-ink-secondary leading-relaxed resize-y"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
