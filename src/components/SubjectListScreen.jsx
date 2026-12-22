import { ArrowRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export function SubjectListScreen({ subjects, userNotes, onSelectSubject }) {
  const { lang, t } = useI18n();

  return (
    <main className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-20">
      <div className="mb-8 sm:mb-10">
        <h1 className="text-[28px] font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-tight khmer-safe">
          {t.subjectsTitle}
        </h1>
        <p className="mt-1.5 text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
          {t.subjectsHelper}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {subjects.map((subject) => {
          const subjectNotes = userNotes.filter((note) => note.subjectId === subject.id);
          const pdfCount = subjectNotes.filter((note) => note.pdfBlob instanceof Blob).length;
          const primaryName =
            lang === 'kh' && subject.khmerName ? subject.khmerName : subject.name;
          const secondaryName =
            lang === 'kh' && subject.khmerName ? subject.name : subject.khmerName;

          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => onSelectSubject(subject.id)}
              className="group text-left w-full rounded-[12px] border border-[#E5E7EB] dark:border-[#1E2736] bg-white dark:bg-[#111827] p-5 sm:p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#4F46E5] dark:hover:border-[#6366F1] hover:shadow-[0_8px_24px_-8px_rgba(17,24,39,0.1)] dark:hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] cursor-pointer flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[18px] font-semibold text-[#111827] dark:text-[#F9FAFB] group-hover:text-[#4F46E5] dark:group-hover:text-[#A5B4FC] transition-colors leading-snug khmer-safe">
                      {primaryName}
                    </h2>
                    {secondaryName && (
                      <p className="text-[12px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 khmer-safe">
                        {secondaryName}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-medium tabular-nums bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4F46E5]/15 dark:text-[#A5B4FC] whitespace-nowrap shrink-0">
                    {subject.maxScore} {t.pts}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="text-[#4B5563] dark:text-[#D1D5DB] tabular-nums">
                    {t.personalStudyCount(subjectNotes.length, pdfCount)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F3F4F6] dark:border-[#1E2736] text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
                <span className="tabular-nums">
                  {t.examPrefix} {subject.examDate}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#4F46E5] dark:text-[#A5B4FC] opacity-80 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {t.open}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
