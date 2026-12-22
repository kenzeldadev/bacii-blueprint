import { Component, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  LoaderCircle,
  Pencil,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  getPdfAnnotationId,
  savePdfAnnotation,
  subscribePdfAnnotations,
} from '../lib/db';
import { useI18n } from '../lib/i18n';
import { PdfAnnotationPage } from './PdfAnnotationPage';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

class PdfErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const annotationModes = [
  { id: 'read', icon: BookOpen, translation: 'annotationRead' },
  { id: 'pen', icon: Pencil, translation: 'annotationPen' },
  { id: 'highlight', icon: Highlighter, translation: 'annotationHighlight' },
  { id: 'eraser', icon: Eraser, translation: 'annotationEraser' },
  { id: 'add-text', icon: Type, translation: 'annotationAddText' },
];

const annotationColors = [
  { name: 'black', value: '#111827' },
  { name: 'red', value: '#DC2626' },
  { name: 'blue', value: '#2563EB' },
  { name: 'yellow', value: '#FACC15' },
];

function AnnotationToolbar({
  mode,
  onModeChange,
  hidden,
  onToggleHidden,
  color,
  onColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onUndo,
  onClearPage,
  canUndo,
  canClear,
  saveState,
}) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const status = {
    saving: { text: t.annotationSaving, icon: LoaderCircle },
    error: { text: t.annotationSaveFailed, icon: AlertCircle },
    saved: { text: t.annotationSaved, icon: Check },
  }[saveState];
  const StatusIcon = status.icon;

  return (
    <div className="sticky top-0 z-30 border-b border-[#E5E7EB] dark:border-[#263042] bg-white/95 dark:bg-[#111827]/95 px-2 py-2 shadow-sm backdrop-blur sm:px-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-[#374151] dark:text-[#E5E7EB] sm:text-[12px]">
          {t.annotationTools}
        </p>
        <div className={`flex items-center gap-1 text-[10px] ${
          saveState === 'error'
            ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
            : 'text-[#6B7280] dark:text-[#9CA3AF]'
        }`} role="status" aria-live="polite">
          <StatusIcon className={`h-3.5 w-3.5 ${saveState === 'saving' ? 'animate-spin' : ''}`} />
          <span>{status.text}</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? t.expandAnnotationTools : t.collapseAnnotationTools}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#F3F4F6] dark:text-[#D1D5DB] dark:hover:bg-[#1F2937] sm:hidden cursor-pointer"
        >
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>

      <div className={`${collapsed ? 'hidden sm:flex' : 'flex'} mt-2 flex-wrap items-center gap-1.5`}>
        {annotationModes.map(({ id, icon: Icon, translation }) => (
          <button
            key={id}
            type="button"
            onClick={() => onModeChange(id)}
            aria-pressed={mode === id}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium transition-colors sm:text-[11px] ${
              mode === id
                ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]'
                : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#A5B4FC] dark:border-[#374151] dark:bg-[#111827] dark:text-[#D1D5DB] dark:hover:border-[#6366F1]'
            } cursor-pointer`}
          >
            <Icon className="h-3.5 w-3.5" />
            {t[translation]}
          </button>
        ))}

        <button
          type="button"
          onClick={onToggleHidden}
          aria-pressed={hidden}
          className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium sm:text-[11px] ${
            hidden
              ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4F46E5]/20 dark:text-[#C7D2FE]'
              : 'border-[#E5E7EB] text-[#4B5563] dark:border-[#374151] dark:text-[#D1D5DB]'
          } cursor-pointer`}
        >
          {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {t.hideMyWriting}
        </button>

        <span className="mx-0.5 hidden h-6 border-l border-[#E5E7EB] dark:border-[#374151] sm:block" />
        <div className="flex items-center gap-1" role="group" aria-label={t.annotationStrokeColor}>
          {annotationColors.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onColorChange(item.value)}
              aria-label={t.annotationColor(item.name)}
              aria-pressed={color === item.value}
              className={`h-5 w-5 rounded-full border-2 ${
                color === item.value
                  ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/20'
                  : 'border-white dark:border-[#111827] ring-1 ring-black/15 dark:ring-white/20'
              } cursor-pointer`}
              style={{ backgroundColor: item.value }}
            />
          ))}
        </div>
        <label className="flex items-center gap-1 text-[10px] text-[#4B5563] dark:text-[#D1D5DB]">
          {t.annotationStrokeWidth}
          <input
            type="range"
            min="1"
            max="12"
            value={strokeWidth}
            onChange={(event) => onStrokeWidthChange(Number(event.target.value))}
            aria-label={t.annotationStrokeWidth}
            className="w-16 accent-[#4F46E5] sm:w-20"
          />
        </label>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E7EB] px-2 text-[10px] font-medium text-[#4B5563] disabled:opacity-40 dark:border-[#374151] dark:text-[#D1D5DB] sm:text-[11px] cursor-pointer disabled:cursor-not-allowed"
        >
          <Undo2 className="h-3.5 w-3.5" />
          {t.annotationUndo}
        </button>
        <button
          type="button"
          onClick={onClearPage}
          disabled={!canClear}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FECACA] px-2 text-[10px] font-medium text-[#B91C1C] disabled:opacity-40 dark:border-[#7F1D1D] dark:text-[#FCA5A5] sm:text-[11px] cursor-pointer disabled:cursor-not-allowed"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t.annotationClearPage}
        </button>
      </div>
    </div>
  );
}

export function PdfScrollViewer({
  file,
  fallbackMessage,
  loadingMessage,
  className = '',
  onError,
  onLoadSuccess,
  subjectId,
  pdfKey,
  focusMode = false,
}) {
  const { t } = useI18n();
  const containerRef = useRef(null);
  const visiblePagesRef = useRef(new Map());
  const pendingSavesRef = useRef(new Map());
  const [source, setSource] = useState(null);
  const [width, setWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadingSource, setLoadingSource] = useState(typeof file === 'string');
  const [annotations, setAnnotations] = useState([]);
  const [annotationMode, setAnnotationMode] = useState('read');
  const [hideMyWriting, setHideMyWriting] = useState(false);
  const [strokeColor, setStrokeColor] = useState('#111827');
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [activePage, setActivePage] = useState(1);
  const [annotationSaveState, setAnnotationSaveState] = useState('saved');
  const [pageActions, setPageActions] = useState(() => new Map());
  const callbacksRef = useRef({ onError, onLoadSuccess });

  useEffect(() => {
    if (!focusMode || !subjectId || !pdfKey) {
      setAnnotations([]);
      return undefined;
    }
    return subscribePdfAnnotations(
      subjectId,
      pdfKey,
      (records) => {
        setAnnotations(records);
        setAnnotationSaveState((state) => state === 'error' ? state : 'saved');
      },
      (error) => {
        console.error('Could not load PDF annotations', error?.name, error?.message);
        setAnnotationSaveState('error');
      }
    );
  }, [focusMode, pdfKey, subjectId]);

  const saveAnnotations = useCallback((pageNumber, changes) => {
    if (!focusMode || !subjectId || !pdfKey) return;
    const record = {
      id: getPdfAnnotationId(subjectId, pdfKey, pageNumber),
      subjectId,
      pdfKey,
      pageNumber,
      strokes: changes.strokes,
      textPins: changes.textPins,
      updatedAt: Date.now(),
    };
    const pending = pendingSavesRef.current.get(pageNumber);
    if (pending) clearTimeout(pending.timer);
    setAnnotationSaveState('saving');
    const timer = setTimeout(async () => {
      const current = pendingSavesRef.current.get(pageNumber);
      if (!current || current.record !== record) return;
      pendingSavesRef.current.delete(pageNumber);
      try {
        await savePdfAnnotation(record);
        if (pendingSavesRef.current.size === 0) setAnnotationSaveState('saved');
      } catch (error) {
        console.error('Could not save PDF annotations', error?.name, error?.message);
        setAnnotationSaveState('error');
      }
    }, 500);
    pendingSavesRef.current.set(pageNumber, { timer, record });
  }, [focusMode, pdfKey, subjectId]);

  useEffect(() => () => {
    for (const { timer, record } of pendingSavesRef.current.values()) {
      clearTimeout(timer);
      savePdfAnnotation(record).catch((error) => {
        console.error('Could not save PDF annotations before closing', error?.name, error?.message);
      });
    }
    pendingSavesRef.current.clear();
  }, [pdfKey, subjectId]);

  const registerPageActions = useCallback((pageNumber, actions) => {
    setPageActions((previous) => {
      const next = new Map(previous);
      if (actions) next.set(pageNumber, actions);
      else next.delete(pageNumber);
      return next;
    });
  }, []);

  const handlePageVisibility = useCallback((pageNumber, ratio) => {
    if (ratio > 0) visiblePagesRef.current.set(pageNumber, ratio);
    else visiblePagesRef.current.delete(pageNumber);
    const bestPage = [...visiblePagesRef.current.entries()]
      .sort((a, b) => b[1] - a[1])[0];
    if (bestPage) setActivePage(bestPage[0]);
  }, []);

  const activeActions = pageActions.get(activePage);

  useEffect(() => {
    callbacksRef.current = { onError, onLoadSuccess };
  }, [onError, onLoadSuccess]);

  useEffect(() => {
    setAnnotationMode('read');
    setHideMyWriting(false);
    setActivePage(1);
    visiblePagesRef.current.clear();
  }, [pdfKey, subjectId]);

  useEffect(() => {
    let active = true;
    setLoadFailed(false);
    setNumPages(0);
    setLoadingSource(typeof file === 'string');

    if (typeof file === 'string') {
      setSource(null);
      fetch(file, { method: 'HEAD' })
        .then((response) => {
          const contentType = response.headers.get('content-type') || '';
          if (!response.ok || contentType.includes('text/html')) {
            throw new Error(`PDF request failed: ${response.status}`);
          }
          if (active) setSource(file);
        })
        .catch((error) => {
          if (!active) return;
          setLoadFailed(true);
          callbacksRef.current.onError?.(error);
        })
        .finally(() => {
          if (active) setLoadingSource(false);
        });
      return () => {
        active = false;
      };
    }
    if (!(file instanceof Blob)) {
      setSource(null);
      setLoadingSource(false);
      return () => {
        active = false;
      };
    }

    const objectUrl = URL.createObjectURL(file);
    setSource(objectUrl);
    setLoadingSource(false);
    return () => {
      active = false;
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measure = () => setWidth(container.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [source, loadFailed]);

  if (loadingSource) {
    return (
      <div className={`flex min-h-40 items-center justify-center px-5 py-10 text-center ${className}`}>
        <p className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{loadingMessage}</p>
      </div>
    );
  }

  if (loadFailed || !source) {
    return (
      <div className={`flex min-h-40 items-center justify-center px-5 py-10 text-center ${className}`}>
        <p role="status" className="max-w-xl text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
          {fallbackMessage}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`overflow-y-auto overscroll-contain bg-[#F3F4F6] dark:bg-[#0B0F17] px-2 sm:px-4 ${className}`}
    >
      {focusMode && (
        <AnnotationToolbar
          mode={annotationMode}
          onModeChange={setAnnotationMode}
          hidden={hideMyWriting}
          onToggleHidden={() => setHideMyWriting((value) => !value)}
          color={strokeColor}
          onColorChange={setStrokeColor}
          strokeWidth={strokeWidth}
          onStrokeWidthChange={setStrokeWidth}
          onUndo={() => activeActions?.undo()}
          onClearPage={() => activeActions?.clear()}
          canUndo={activeActions?.canUndo() || false}
          canClear={activeActions?.canClear() || false}
          saveState={annotationSaveState}
        />
      )}
      <PdfErrorBoundary
        resetKey={source}
        onError={(error) => callbacksRef.current.onError?.(error)}
        fallback={
          <p role="status" className="py-12 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
            {fallbackMessage}
          </p>
        }
      >
        <Document
          file={source}
          onLoadSuccess={({ numPages: pageCount }) => {
            setNumPages(pageCount);
            setLoadFailed(false);
            callbacksRef.current.onLoadSuccess?.(pageCount);
          }}
          onLoadError={(error) => {
            setLoadFailed(true);
            callbacksRef.current.onError?.(error);
          }}
          onSourceError={(error) => {
            setLoadFailed(true);
            callbacksRef.current.onError?.(error);
          }}
          loading={
            <p className="py-12 text-center text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
              {loadingMessage}
            </p>
          }
          error={
            <p role="status" className="py-12 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
              {fallbackMessage}
            </p>
          }
          noData={
            <p className="py-12 text-center text-[14px] text-[#6B7280] dark:text-[#9CA3AF] khmer-safe">
              {fallbackMessage}
            </p>
          }
        >
          {width > 0 &&
            Array.from({ length: numPages }, (_, index) => (
              <PdfAnnotationPage
                key={`page-${index + 1}`}
                pageNumber={index + 1}
                annotationRecord={annotations.find((item) => item.pageNumber === index + 1)}
                mode={focusMode ? annotationMode : 'read'}
                hidden={focusMode && hideMyWriting}
                strokeColor={strokeColor}
                strokeWidth={strokeWidth}
                onSave={saveAnnotations}
                onRegisterActions={registerPageActions}
                onPageVisibility={handlePageVisibility}
                scrollRootRef={containerRef}
              >
                <Page
                  pageNumber={index + 1}
                  width={Math.max(1, width - 16)}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="mx-auto w-fit max-w-full shadow-md"
                />
              </PdfAnnotationPage>
            ))}
        </Document>
      </PdfErrorBoundary>
    </div>
  );
}
