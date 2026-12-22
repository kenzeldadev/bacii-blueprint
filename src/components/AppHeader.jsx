import { ArrowDownUp, Moon, Sun } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export function AppHeader({
  showSubtitle = false,
  onLogoClick,
  onOpenBackup,
  theme,
  onToggleTheme,
}) {
  const { lang, setLang, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] dark:border-[#1E2736] bg-[#FFFFFF]/92 dark:bg-[#0B0F17]/92 backdrop-blur-md">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onLogoClick}
          className="text-left group cursor-pointer focus-visible:rounded-md min-w-0 shrink"
        >
          <span className="block text-[16px] sm:text-[18px] font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors truncate whitespace-nowrap">
            {t.appName}
          </span>
          {showSubtitle && (
            <span className="block text-[11.5px] sm:text-[12px] text-[#6B7280] dark:text-[#9CA3AF] leading-tight truncate whitespace-nowrap">
              {t.appSubtitle}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="inline-flex items-center p-0.5 rounded-xl border border-[#E5E7EB] dark:border-[#263042] bg-[#F3F4F6] dark:bg-[#161E2E] h-9 shrink-0"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`h-full px-2.5 rounded-[9px] text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#111827] text-[#4F46E5] dark:text-[#A5B4FC] shadow-xs'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('kh')}
              aria-pressed={lang === 'kh'}
              className={`h-full px-2.5 rounded-[9px] text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                lang === 'kh'
                  ? 'bg-white dark:bg-[#111827] text-[#4F46E5] dark:text-[#A5B4FC] shadow-xs'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
              }`}
            >
              KH
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
            title={theme === 'dark' ? t.switchToLight : t.switchToDark}
            className="w-9 h-9 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#263042] hover:bg-[#F3F4F6] dark:hover:bg-[#161E2E] text-[#4B5563] dark:text-[#D1D5DB] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            aria-label={t.importExport}
            title={t.importExport}
            className="h-9 sm:h-10 px-2.5 sm:px-3 inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] dark:border-[#263042] bg-white dark:bg-[#111827] hover:border-[#4F46E5] dark:hover:border-[#818CF8] hover:text-[#4F46E5] dark:hover:text-[#818CF8] text-[#374151] dark:text-[#E5E7EB] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowDownUp className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">{t.importExport}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
