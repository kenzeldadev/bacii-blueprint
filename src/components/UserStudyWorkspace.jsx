import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  FileText,
  Maximize2,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { isPdfFile } from '../lib/roman';
import { useI18n } from '../lib/i18n';

const PdfScrollViewer = lazy(() =>
  import('./PdfScrollViewer').then((module) => ({ default: module.PdfScrollViewer }))
);

const cardClass =
  'rounded-xl border border-[#E5E7EB] dark:border-[#263042] bg-white dark:bg-[#111827]';

function formatUpdatedDate(timestamp, language) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat(language === 'kh' ? 'km-KH' : 'en-US', {
    dateStyle: 'medium',
  }).format(new Date(timestamp));
}

function NoteEditor({ note, onClose, onUpdateNote, onDeleteNote }) {
  const { lang, t } = useI18n();
  const initialDraft = {
    title: note.title || '',
    content: note.content || '',
  };
  const [title, setTitle] = useState(initialDraft.title);
  const [content, setContent] = useState(initialDraft.content);
  const [saveState, setSaveState] = useState('saved');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const draftRef = useRef(initialDraft);
  const lastSavedRef = useRef(initialDraft);
  const timerRef = useRef(null);
  const readerRef = useRef(null);
  const fileInputRef = useRef(null);
  const [pdfObjectUrl, setPdfObjectUrl] = useState('');
  const hasPdf = note.pdfBlob instanceof Blob;

  useEffect(() => {
    if (!hasPdf) {
      setPdfObjectUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(note.pdfBlob);
    setPdfObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [hasPdf, note.pdfBlob]);

  const persistDraft = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const draft = { ...draftRef.current };
    if (
      draft.title === lastSavedRef.current.title &&
      draft.content === lastSavedRef.current.content
    ) {
      return;
    }
    setSaveState('saving');
    setError('');
    try {
      await onUpdateNote(note.id, draft);
      lastSavedRef.current = draft;
      setSaveState('saved');
    } catch (saveError) {
      console.error('Could not autosave note', saveError?.name, saveError?.message);
      setSaveState('error');
      setError(t.noteSaveFailed);
      throw saveError;
    }
  }, [note.id, onUpdateNote, t.noteSaveFailed]);

  useEffect(() => {
    if (
      draftRef.current.title === lastSavedRef.current.title &&
      draftRef.current.content === lastSavedRef.current.content
    ) {
      return undefined;
    }
    timerRef.current = setTimeout(() => {
      persistDraft().catch(() => {});
    }, 500);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [title, content, persistDraft]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (focusMode) setFocusMode(false);
        else persistDraft().then(onClose).catch(() => {});
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode, onClose, persistDraft]);

  const changeTitle = (value) => {
    draftRef.current = { ...draftRef.current, title: value };
    setTitle(value);
  };

  const changeContent = (value) => {
    draftRef.current = { ...draftRef.current, content: value };
    setContent(value);
  };

  const handleClose = async () => {
    try {
      await persistDraft();
      onClose();
    } catch {
      // Keep the editor open so the user can retry after a save failure.
    }
  };

  const handleAttach = async (file) => {
    if (!file) return;
    if (!isPdfFile(file)) {
      setError(t.fileTypeError);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await persistDraft();
      await onUpdateNote(note.id, {
        pdfBlob: file,
        pdfFileName: file.name,
      });
    } catch (uploadError) {
      console.error('Could not attach PDF to note', uploadError?.name, uploadError?.message);
      setError(t.uploadFailed);
    } finally {
      setBusy(false);
    }
  };

  const handleRemovePdf = async () => {
    setBusy(true);
    setError('');
    try {
      await onUpdateNote(note.id, { pdfBlob: null, pdfFileName: '' });
    } catch (removeError) {
      console.error('Could not remove note PDF', removeError?.name, removeError?.message);
      setError(t.uploadFailed);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setError('');
    try {
      await onDeleteNote(note.id);
      onClose();
    } catch (deleteError) {
      console.error('Could not delete note', deleteError?.name, deleteError?.message);
      setError(t.noteSaveFailed);
      setBusy(false);
    }
  };

  const openReader = () => {
    readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/65 p-2 sm:p-6 flex items-center justify-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-editor-title"
        className="w-full max-w-[860px] max-h-[94vh] overflow-y-auto rounded-2xl border border-[#E5E7EB] dark:border-[#263042] bg-white dark:bg-[#111827] shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#F3F4F6] dark:border-[#263042] bg-white/95 dark:bg-[#111827]/95 px-4 sm:px-7 py-3 backdrop-blur">
          <div className="flex items-center gap-2 text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
            <FileText className="h-4 w-4 text-[#4F46E5] dark:text-[#A5B4FC]" />
            <span>{saveState === 'saving' ? t.savingNote : saveState === 'error' ? t.saveFailed : t.savedNote}</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.closeModal}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 sm:px-7 py-6 sm:py-8">
          <input
            id="note-editor-title"
            autoFocus
            value={title}
            onChange={(event) => changeTitle(event.target.value)}
            placeholder={t.untitledNote}
            aria-label={t.noteTitle}
            className="w-full border-0 bg-transparent text-[26px] sm:text-[32px] leading-tight font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] outline-none khmer-safe"
          />
          <div className="my-5 border-t border-[#F3F4F6] dark:border-[#263042]" />
          <textarea
            value={content}
            onChange={(event) => changeContent(event.target.value)}
            placeholder={t.notePlaceholder}
            aria-label={t.noteContent}
            className="min-h-[190px] w-full resize-y border-0 bg-transparent text-[15px] leading-7 text-[#374151] dark:text-[#D1D5DB] placeholder:text-[#9CA3AF] outline-none khmer-safe"
          />

          <div className="mt-5 rounded-xl border border-dashed border-[#D1D5DB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#0B0F17] p-4 sm:p-5">
            {hasPdf ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Paperclip className="h-5 w-5 shrink-0 text-[#4F46E5] dark:text-[#A5B4FC]" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#111827] dark:text-[#F3F4F6]">
                      {note.pdfFileName || t.attachedPdf}
                    </p>
                    <p className="text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">{t.pdfAttached}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
                  <button
                    type="button"
                    onClick={openReader}
                    className="h-8 rounded-lg border border-[#E5E7EB] dark:border-[#374151] px-3 text-[12px] font-medium text-[#374151] dark:text-[#E5E7EB] cursor-pointer"
                  >
                    {t.readInline}
                  </button>
                  <label className="h-8 rounded-lg border border-[#E5E7EB] dark:border-[#374151] px-3 inline-flex items-center text-[12px] font-medium text-[#374151] dark:text-[#E5E7EB] cursor-pointer">
                    {t.replacePdf}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      className="sr-only"
                      disabled={busy}
                      onChange={(event) => {
                        handleAttach(event.target.files?.[0]);
                        event.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleRemovePdf}
                    disabled={busy}
                    className="h-8 rounded-lg px-2 text-[12px] text-[#B91C1C] dark:text-[#FCA5A5] disabled:opacity-50 cursor-pointer"
                  >
                    {t.removePdf}
                  </button>
                </div>
              </div>
            ) : (
              <label
                className="flex min-h-[76px] items-center justify-center gap-3 text-center cursor-pointer"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  handleAttach(event.dataTransfer.files?.[0]);
                }}
              >
                <Upload className="h-5 w-5 text-[#4F46E5] dark:text-[#A5B4FC]" />
                <span>
                  <span className="block text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB]">
                    {t.attachPdf}
                  </span>
                  <span className="mt-1 block text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
                    {t.optionalPdfHint}
                  </span>
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => {
                    handleAttach(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />
              </label>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-3 text-[12px] text-[#B91C1C] dark:text-[#FCA5A5] khmer-safe">
              {error}
            </p>
          )}

          {hasPdf && (
            <div
              ref={readerRef}
              className={
                focusMode
                  ? 'fixed inset-0 z-[60] bg-[#F9FAFB] dark:bg-[#0B0F17] p-3 sm:p-6'
                  : 'mt-6 overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-[#263042]'
              }
            >
              <div className={focusMode ? 'mx-auto flex h-full max-w-[1100px] flex-col' : ''}>
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#263042] px-3 py-2">
                  <span className="truncate text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB]">
                    {note.pdfFileName || t.attachedPdf}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    {pdfObjectUrl && (
                      <a
                        href={pdfObjectUrl}
                        download={note.pdfFileName || 'study-note.pdf'}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4F46E5] dark:text-[#A5B4FC]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {t.downloadPdf}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setFocusMode(!focusMode)}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4F46E5] dark:text-[#A5B4FC] cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      {focusMode ? t.exitFocusMode : t.focusMode}
                    </button>
                  </div>
                </div>
                <Suspense
                  fallback={<p className="py-12 text-center text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{t.loadingPdf}</p>}
                >
                  <PdfScrollViewer
                    file={note.pdfBlob}
                    fallbackMessage={t.userPdfUnreadable}
                    loadingMessage={t.loadingPdf}
                    className={focusMode ? 'flex-1 rounded-xl' : 'h-[min(60vh,700px)]'}
                    subjectId={note.subjectId}
                    pdfKey={note.id}
                    focusMode={focusMode}
                  />
                </Suspense>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-[#F3F4F6] dark:border-[#263042] pt-4">
            <span className="text-[12px] text-[#9CA3AF]">
              {t.updatedOn(formatUpdatedDate(note.updatedAt, lang))}
            </span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="inline-flex h-9 items-center justify-center gap-1.5 self-start rounded-lg border border-[#FECACA] dark:border-[#7F1D1D] px-3 text-[12px] font-medium text-[#B91C1C] dark:text-[#FCA5A5] disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.deleteNote}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function UserStudyWorkspace({ subjectId, userNotes, onAddNote, onUpdateNote, onDeleteNote }) {
  const { lang, t } = useI18n();
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [error, setError] = useState('');

  const notes = [...userNotes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const activeNote = notes.find((note) => note.id === activeNoteId);

  const createNote = async () => {
    setError('');
    try {
      const note = await onAddNote(subjectId);
      setActiveNoteId(note.id);
    } catch (createError) {
      console.error('Could not create study note', createError?.name, createError?.message);
      setError(t.noteSaveFailed);
    }
  };

  const deleteFromCard = async (noteId) => {
    setError('');
    try {
      await onDeleteNote(noteId);
    } catch (deleteError) {
      console.error('Could not delete study note', deleteError?.name, deleteError?.message);
      setError(t.noteSaveFailed);
    }
  };

  return (
    <>
      <section className={`${cardClass} p-4 sm:p-6`} aria-labelledby="personal-study-notes-title">
        <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="personal-study-notes-title" className="text-[18px] font-semibold text-[#111827] dark:text-[#F9FAFB] khmer-safe">
              {t.personalStudyNotes}
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
              {t.savedLocally}
            </p>
          </div>
          <button
            type="button"
            onClick={createNote}
            className="h-9 shrink-0 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] px-3 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-white transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.newNote}
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-3 text-[12px] text-[#B91C1C] dark:text-[#FCA5A5] khmer-safe">
            {error}
          </p>
        )}

        {notes.length === 0 ? (
          <button
            type="button"
            onClick={createNote}
            className="w-full rounded-xl border border-dashed border-[#D1D5DB] dark:border-[#374151] bg-[#F9FAFB] dark:bg-[#0B0F17] px-4 py-10 text-center transition-colors hover:border-[#818CF8] cursor-pointer"
          >
            <FileText className="mx-auto mb-3 h-7 w-7 text-[#9CA3AF]" />
            <span className="block text-[14px] font-medium text-[#374151] dark:text-[#E5E7EB] khmer-safe">
              {t.noStudyNotes}
            </span>
          </button>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {notes.map((note) => {
              const hasPdf = note.pdfBlob instanceof Blob;
              return (
                <li
                  key={note.id}
                  className="group rounded-xl border border-[#E5E7EB] dark:border-[#263042] bg-white dark:bg-[#0B0F17] p-4 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5] dark:text-[#A5B4FC]" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[15px] font-semibold text-[#111827] dark:text-[#F3F4F6]">
                        {note.title?.trim() || t.untitledNote}
                      </h3>
                      <p className="mt-1 min-h-10 line-clamp-2 whitespace-pre-wrap text-[12px] leading-5 text-[#6B7280] dark:text-[#9CA3AF]">
                        {note.content?.trim() || t.emptyNotePreview}
                      </p>
                      {hasPdf && (
                        <div className="mt-3 flex items-center gap-1.5 min-w-0">
                          <span className="shrink-0 rounded-full bg-[#EEF2FF] dark:bg-[#4F46E5]/20 px-2 py-1 text-[10px] font-medium text-[#4338CA] dark:text-[#C7D2FE]">
                            {t.pdfAttached}
                          </span>
                          <span className="truncate text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                            {note.pdfFileName || t.attachedPdf}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F3F4F6] dark:border-[#1E2736] pt-3">
                    <span className="truncate text-[11px] text-[#9CA3AF]">
                      {t.updatedOn(formatUpdatedDate(note.updatedAt, lang))}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveNoteId(note.id)}
                        className="h-7 rounded-md bg-[#EEF2FF] dark:bg-[#4F46E5]/20 px-2.5 text-[11px] font-medium text-[#4338CA] dark:text-[#C7D2FE] cursor-pointer"
                      >
                        {t.openNote}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFromCard(note.id)}
                        aria-label={`${t.deleteNote}: ${note.title || t.untitledNote}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:hover:bg-[#7F1D1D]/20 dark:hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {activeNote && (
        <NoteEditor
          key={activeNote.id}
          note={activeNote}
          onClose={() => setActiveNoteId(null)}
          onUpdateNote={onUpdateNote}
          onDeleteNote={onDeleteNote}
        />
      )}
    </>
  );
}
