import { lazy, Suspense, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { getCuratedPdfUrl } from '../lib/curatedPdfs';
import { useI18n } from '../lib/i18n';
import { UserStudyWorkspace } from './UserStudyWorkspace';

const PdfScrollViewer = lazy(() =>
  import('./PdfScrollViewer').then((module) => ({ default: module.PdfScrollViewer }))
);

const cardClass =
  'rounded-[12px] border border-[#E5E7EB] dark:border-[#1E2736] bg-white dark:bg-[#111827]';

export function SubjectBlueprintScreen({
  subject,
  userNotes,
  onBackHome,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) {
  const { lang, t } = useI18n();
  const [curatedFailed, setCuratedFailed] = useState(false);
  const [curatedReady, setCuratedReady] = useState(false);
  const [focusViewer, setFocusViewer] = useState(null);

  const primaryName =
    lang === 'kh' && subject.khmerName ? subject.khmerName : subject.name;
  const secondaryName =
    lang === 'kh' && subject.khmerName ? subject.name : subject.khmerName;
  const curatedPdfUrl = getCuratedPdfUrl(subject.id);
  useEffect(() => {
    setCuratedFailed(false);
    setCuratedReady(false);
    setFocusViewer(null);
  }, [subject.id]);

  return (
    <main className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-16">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-[13px] text-[#4F46E5] dark:text-[#A5B4FC] hover:text-[#4338CA] dark:hover:text-[#C7D2FE] mb-5 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.backToSubjects}
      </button>

      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-tight khmer-safe">
              {primaryName}
            </h1>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-medium tabular-nums bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4F46E5]/15 dark:text-[#A5B4FC] whitespace-nowrap">
              {subject.maxScore} {t.pts}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums khmer-safe">
            {secondaryName ? `${secondaryName} · ` : ''}
            {t.examPrefix} {subject.examDate}
          </p>
        </div>
      </header>

      <section className={`${cardClass} overflow-hidden mb-8`} aria-labelledby="curated-pdf-title">
        <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#1E2736]">
          <div>
            <h2 id="curated-pdf-title" className="text-[17px] font-semibold text-[#111827] dark:text-[#F9FAFB] khmer-safe">
              {t.curatedSectionTitle}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
              {t.curatedPdfTitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {curatedPdfUrl && curatedReady && !curatedFailed && (
              <button
                type="button"
                onClick={() => setFocusViewer('curated')}
                className="h-9 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#263042] hover:border-[#4F46E5] dark:hover:border-[#818CF8] text-[12px] font-medium text-[#374151] dark:text-[#E5E7EB] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                {t.focusMode}
              </button>
            )}
          </div>
        </div>

        {curatedPdfUrl && focusViewer !== 'curated' ? (
          <Suspense
            fallback={<p className="py-12 text-center text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{t.loadingPdf}</p>}
          >
            <PdfScrollViewer
              file={curatedFailed ? null : curatedPdfUrl}
              fallbackMessage={t.curatedPdfMissing}
              loadingMessage={t.loadingPdf}
              className="h-[min(78vh,900px)]"
              subjectId={subject.id}
              pdfKey="curated"
              onError={() => setCuratedFailed(true)}
              onLoadSuccess={() => setCuratedReady(true)}
            />
          </Suspense>
        ) : !curatedPdfUrl ? (
          <p role="status" className="px-5 py-10 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
            {t.curatedPdfMissing}
          </p>
        ) : null}
      </section>

      <UserStudyWorkspace
        subjectId={subject.id}
        userNotes={userNotes}
        onAddNote={onAddNote}
        onUpdateNote={onUpdateNote}
        onDeleteNote={onDeleteNote}
      />

      {focusViewer === 'curated' && (
        <div className="fixed inset-0 z-40 bg-[#F9FAFB] dark:bg-[#0B0F17] p-3 sm:p-6">
          <div className="max-w-[1100px] mx-auto h-full flex flex-col">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold truncate">{t.curatedPdfTitle}</h2>
              <button
                type="button"
                onClick={() => setFocusViewer(null)}
                className="h-9 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#263042] inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                {t.exitFocusMode}
              </button>
            </div>
            <Suspense
              fallback={<p className="py-12 text-center text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{t.loadingPdf}</p>}
            >
              <PdfScrollViewer
                file={curatedFailed ? null : curatedPdfUrl}
                fallbackMessage={t.curatedPdfMissing}
                loadingMessage={t.loadingPdf}
                className="flex-1 rounded-xl"
                subjectId={subject.id}
                pdfKey="curated"
                focusMode
                onError={() => setCuratedFailed(true)}
                onLoadSuccess={() => setCuratedReady(true)}
              />
            </Suspense>
          </div>
        </div>
      )}
    </main>
  );
}
