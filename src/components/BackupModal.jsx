import { useEffect, useRef, useState } from 'react';
import { Check, Download, FileJson, Upload, X } from 'lucide-react';
import { buildBackupPayload, validateAndHydrateBackup } from '../lib/db';
import { useI18n } from '../lib/i18n';

export function BackupModal({
  subjects,
  userNotes,
  onClose,
  onImport,
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState('export');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [parsedBackup, setParsedBackup] = useState(null);
  const [importError, setImportError] = useState(null);
  const [exportError, setExportError] = useState(null);
  const [exportDone, setExportDone] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);
  const attachedPdfCount = userNotes.filter((note) => note.pdfBlob instanceof Blob).length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownload = async () => {
    setExportError(null);
    setExporting(true);
    try {
      const payload = await buildBackupPayload(subjects, userNotes);
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStamp = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bac-ii-exam-blueprint-${dateStamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportDone(true);
      window.setTimeout(() => setExportDone(false), 2500);
    } catch {
      setExportError(t.exportError);
    } finally {
      setExporting(false);
    }
  };

  const handleFile = async (file) => {
    setImportError(null);
    setParsedBackup(null);
    setSelectedFileName(file.name);

    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      const validation = await validateAndHydrateBackup(raw);
      if (validation.valid === false) {
        const localized =
          validation.errorKey && t.backupErrors?.[validation.errorKey]
            ? t.backupErrors[validation.errorKey]
            : validation.error;
        setImportError(localized);
        return;
      }
      setParsedBackup(validation.data);
    } catch {
      setImportError(t.invalidJsonError);
    }
  };

  const handleConfirmImport = async () => {
    if (!parsedBackup) return;
    setImporting(true);
    try {
      await onImport(parsedBackup);
      onClose();
    } catch {
      setImportError(t.importSaveError);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.backupTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[4px] p-4 animate-backdrop-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] rounded-[16px] border border-[#E5E7EB] dark:border-[#263042] bg-white dark:bg-[#111827] shadow-2xl overflow-hidden animate-modal-in"
      >
        <div className="px-6 pt-5 pb-4 flex items-center justify-between border-b border-[#F3F4F6] dark:border-[#1E2736]">
          <h2 className="text-[18px] font-semibold text-[#111827] dark:text-[#F9FAFB] khmer-safe">
            {t.backupTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F3F4F6] dark:bg-[#161E2E]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'export'}
              onClick={() => setTab('export')}
              className={`h-9 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                tab === 'export'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F9FAFB] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
              }`}
            >
              {t.exportTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'import'}
              onClick={() => setTab('import')}
              className={`h-9 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                tab === 'import'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F9FAFB] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
              }`}
            >
              {t.importTab}
            </button>
          </div>
        </div>

        <div className="p-6">
          {tab === 'export' ? (
            <div className="space-y-5">
              <p className="text-[14px] text-[#4B5563] dark:text-[#D1D5DB] leading-relaxed khmer-safe">
                {t.exportDescription}
              </p>

              <div className="rounded-xl bg-[#F9FAFB] dark:bg-[#0B0F17] border border-[#E5E7EB] dark:border-[#1E2736] px-4 py-3 text-[13px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums khmer-safe">
                {t.storedSummary(subjects.length, userNotes.length, attachedPdfCount)}
              </div>

              {exportError && (
                <p className="text-[12px] text-[#DC2626] dark:text-[#F87171] khmer-safe">
                  {exportError}
                </p>
              )}

              <button
                type="button"
                disabled={exporting}
                onClick={handleDownload}
                className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {exportDone ? (
                  <>
                    <Check className="w-4 h-4" />
                    {t.backupDownloaded}
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    {t.downloadBackup}
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-[14px] text-[#4B5563] dark:text-[#D1D5DB] leading-relaxed khmer-safe">
                {t.importDescription}
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-xl border border-dashed p-6 text-center transition-colors cursor-pointer ${
                  dragActive
                    ? 'border-[#4F46E5] bg-[#EEF2FF]/60 dark:bg-[#4F46E5]/10'
                    : parsedBackup
                    ? 'border-[#059669]/60 bg-[#ECFDF5]/40 dark:bg-[#059669]/10'
                    : 'border-[#D1D5DB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#0B0F17] hover:border-[#4F46E5] dark:hover:border-[#818CF8]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#263042] flex items-center justify-center mx-auto mb-3 text-[#4F46E5] dark:text-[#A5B4FC]">
                  {parsedBackup ? <FileJson className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
                </div>
                {parsedBackup ? (
                  <div>
                    <p className="text-[13px] font-medium text-[#111827] dark:text-[#F9FAFB] truncate">
                      {selectedFileName}
                    </p>
                    <p className="mt-1 text-[12px] text-[#059669] dark:text-[#34D399] tabular-nums khmer-safe">
                      {t.readyToImport(
                        parsedBackup.subjects.length,
                        parsedBackup.userNotes.length,
                        parsedBackup.userNotes.filter((note) => note.pdfBlob instanceof Blob).length
                      )}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB] khmer-safe">
                      {t.dropBackupPrompt}
                    </p>
                    <p className="mt-1 text-[12px] text-[#9CA3AF] khmer-safe">
                      {t.acceptsJsonHint}
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                  e.target.value = '';
                }}
              />

              {importError && (
                <p className="text-[12px] text-[#DC2626] dark:text-[#F87171] khmer-safe">
                  {importError}
                </p>
              )}

              <button
                type="button"
                disabled={!parsedBackup || importing}
                onClick={handleConfirmImport}
                className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-45 disabled:pointer-events-none text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                {importing ? t.importingBtn : t.importBtn}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
