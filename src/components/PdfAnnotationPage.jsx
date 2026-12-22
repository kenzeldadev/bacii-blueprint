import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { generateId } from '../lib/roman';

const pinColors = {
  yellow: 'bg-amber-100 dark:bg-amber-900/80',
  blue: 'bg-blue-100 dark:bg-blue-900/80',
  red: 'bg-rose-100 dark:bg-rose-900/80',
  black: 'bg-gray-200 dark:bg-gray-800',
};

function distanceToSegment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (dx === 0 && dy === 0) return Math.hypot(point.x - start.x, point.y - start.y);
  const ratio = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(point.x - (start.x + ratio * dx), point.y - (start.y + ratio * dy));
}

function paintStroke(context, stroke, width, height) {
  const points = stroke.points || [];
  if (!points.length) return;

  context.beginPath();
  context.strokeStyle = stroke.color || '#111827';
  context.fillStyle = stroke.color || '#111827';
  context.globalAlpha = stroke.mode === 'highlight' ? 0.35 : 1;
  context.lineWidth = Math.max(
    1,
    (stroke.width || 0.003) * width * (stroke.mode === 'highlight' ? 5 : 1)
  );
  context.lineCap = 'round';
  context.lineJoin = 'round';

  if (points.length === 1) {
    context.arc(points[0].x * width, points[0].y * height, context.lineWidth / 2, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    return;
  }

  context.moveTo(points[0].x * width, points[0].y * height);
  for (let index = 1; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    context.quadraticCurveTo(
      current.x * width,
      current.y * height,
      ((current.x + next.x) / 2) * width,
      ((current.y + next.y) / 2) * height
    );
  }
  const last = points[points.length - 1];
  context.lineTo(last.x * width, last.y * height);
  context.stroke();
  context.globalAlpha = 1;
}

export function PdfAnnotationPage({
  pageNumber,
  annotationRecord,
  mode,
  hidden,
  strokeColor,
  strokeWidth,
  onSave,
  onRegisterActions,
  onPageVisibility,
  scrollRootRef,
  children,
}) {
  const pageRef = useRef(null);
  const surfaceRef = useRef(null);
  const canvasRef = useRef(null);
  const currentStrokeRef = useRef(null);
  const historyRef = useRef([]);
  const strokesRef = useRef([]);
  const textPinsRef = useRef([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [strokes, setStrokes] = useState([]);
  const [textPins, setTextPins] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [editingPinId, setEditingPinId] = useState(null);

  useEffect(() => {
    const nextStrokes = Array.isArray(annotationRecord?.strokes) ? annotationRecord.strokes : [];
    const nextPins = Array.isArray(annotationRecord?.textPins) ? annotationRecord.textPins : [];
    strokesRef.current = nextStrokes;
    textPinsRef.current = nextPins;
    setStrokes(nextStrokes);
    setTextPins(nextPins);
  }, [annotationRecord?.id, annotationRecord?.updatedAt]);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return undefined;
    const observer = new ResizeObserver(() => {
      const rect = surface.getBoundingClientRect();
      setDimensions({ width: rect.width, height: rect.height });
    });
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => onPageVisibility(pageNumber, entry.isIntersecting ? entry.intersectionRatio : 0),
      { root: scrollRootRef.current || null, threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }
    );
    observer.observe(page);
    return () => {
      observer.disconnect();
      onPageVisibility(pageNumber, 0);
    };
  }, [onPageVisibility, pageNumber, scrollRootRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width <= 0 || dimensions.height <= 0) return;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(dimensions.width * pixelRatio);
    canvas.height = Math.round(dimensions.height * pixelRatio);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, dimensions.width, dimensions.height);
    if (!hidden) {
      [...strokes, ...(currentStroke ? [currentStroke] : [])].forEach((stroke) =>
        paintStroke(context, stroke, dimensions.width, dimensions.height)
      );
    }
  }, [currentStroke, dimensions, hidden, strokes]);

  const commit = useCallback((nextStrokes, nextPins, recordHistory = true) => {
    if (recordHistory) {
      historyRef.current.push({
        strokes: strokesRef.current,
        textPins: textPinsRef.current,
      });
    }
    strokesRef.current = nextStrokes;
    textPinsRef.current = nextPins;
    setStrokes(nextStrokes);
    setTextPins(nextPins);
    onSave(pageNumber, { strokes: nextStrokes, textPins: nextPins });
  }, [onSave, pageNumber]);

  const makePoint = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (event) => {
    if (hidden || mode === 'read') return;
    event.preventDefault();
    const point = makePoint(event);

    if (mode === 'add-text') {
      const pin = { id: generateId('pin'), x: point.x, y: point.y, text: '', color: 'yellow' };
      commit(strokesRef.current, [...textPinsRef.current, pin]);
      setEditingPinId(pin.id);
      return;
    }

    if (mode === 'eraser') {
      const tolerance = Math.max(0.012, 12 / Math.max(1, dimensions.width));
      let erasedIndex = -1;
      for (let index = strokesRef.current.length - 1; index >= 0; index -= 1) {
        const points = strokesRef.current[index].points || [];
        if (points.some((item, pointIndex) =>
          pointIndex === 0
            ? Math.hypot(point.x - item.x, point.y - item.y) <= tolerance
            : distanceToSegment(point, points[pointIndex - 1], item) <= tolerance
        )) {
          erasedIndex = index;
          break;
        }
      }
      if (erasedIndex >= 0) {
        commit(
          strokesRef.current.filter((_, index) => index !== erasedIndex),
          textPinsRef.current
        );
      }
      return;
    }

    if (mode !== 'pen' && mode !== 'highlight') return;
    const stroke = {
      id: generateId('stroke'),
      mode,
      color: mode === 'highlight' ? '#FACC15' : strokeColor,
      width: strokeWidth / 1000,
      points: [point],
    };
    currentStrokeRef.current = stroke;
    setCurrentStroke(stroke);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!currentStrokeRef.current) return;
    event.preventDefault();
    const nextStroke = {
      ...currentStrokeRef.current,
      points: [...currentStrokeRef.current.points, makePoint(event)],
    };
    currentStrokeRef.current = nextStroke;
    setCurrentStroke(nextStroke);
  };

  const finishStroke = (event) => {
    const stroke = currentStrokeRef.current;
    if (!stroke) return;
    event.preventDefault();
    currentStrokeRef.current = null;
    setCurrentStroke(null);
    commit([...strokesRef.current, stroke], textPinsRef.current);
  };

  const updatePin = (pinId, patch) => {
    commit(
      strokesRef.current,
      textPinsRef.current.map((pin) => pin.id === pinId ? { ...pin, ...patch } : pin)
    );
  };

  const deletePin = (pinId) => {
    commit(
      strokesRef.current,
      textPinsRef.current.filter((pin) => pin.id !== pinId)
    );
  };

  const undo = () => {
    const previous = historyRef.current.pop();
    if (previous) {
      commit(previous.strokes, previous.textPins, false);
      return;
    }
    if (strokesRef.current.length) {
      commit(strokesRef.current.slice(0, -1), textPinsRef.current);
    } else if (textPinsRef.current.length) {
      commit(strokesRef.current, textPinsRef.current.slice(0, -1));
    }
  };

  const clear = () => {
    if (!strokesRef.current.length && !textPinsRef.current.length) return;
    commit([], []);
  };

  const actionRefs = useRef({});
  actionRefs.current = {
    undo,
    clear,
    canUndo: () => historyRef.current.length > 0 || strokesRef.current.length > 0 || textPinsRef.current.length > 0,
    canClear: () => strokesRef.current.length > 0 || textPinsRef.current.length > 0,
  };

  useEffect(() => {
    const actions = {
      undo: () => actionRefs.current.undo(),
      clear: () => actionRefs.current.clear(),
      canUndo: () => actionRefs.current.canUndo(),
      canClear: () => actionRefs.current.canClear(),
    };
    onRegisterActions(pageNumber, actions);
    return () => onRegisterActions(pageNumber, null);
  }, [onRegisterActions, pageNumber]);

  const interactive = !hidden && mode !== 'read';

  return (
    <div ref={pageRef} data-annotation-page={pageNumber} className="w-full py-3">
      <div ref={surfaceRef} className="relative mx-auto w-fit">
        {children}
        <canvas
          ref={canvasRef}
          aria-label={`PDF annotations page ${pageNumber}`}
          className={`absolute inset-0 h-full w-full ${
            interactive ? 'pointer-events-auto touch-none' : 'pointer-events-none'
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
        <div
          className={`absolute inset-0 ${
            hidden ? 'pointer-events-none opacity-0' : 'pointer-events-none'
          }`}
          aria-hidden={hidden}
        >
          {textPins.map((pin) => (
            <div
              key={pin.id}
              className={`group absolute pointer-events-auto ${
                pinColors[pin.color] || pinColors.yellow
              } w-36 max-w-[42%] rounded-md shadow-sm ring-1 ring-black/10 dark:ring-white/10`}
              style={{
                left: `${pin.x * 100}%`,
                top: `${pin.y * 100}%`,
                transform: `${pin.x > 0.78 ? 'translateX(-100%)' : ''} ${pin.y > 0.88 ? 'translateY(-100%)' : ''}`,
              }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <textarea
                value={pin.text}
                autoFocus={editingPinId === pin.id}
                aria-label={`Page ${pageNumber} text annotation`}
                placeholder="..."
                rows={Math.min(5, Math.max(2, (pin.text || '').split('\n').length))}
                onFocus={() => setEditingPinId(pin.id)}
                onBlur={() => setEditingPinId(null)}
                onChange={(event) => updatePin(pin.id, { text: event.target.value })}
                className="min-h-12 w-full resize-y rounded-md bg-transparent px-2 py-1.5 pr-7 text-[12px] leading-4 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 outline-none break-words"
              />
              <button
                type="button"
                onClick={() => deletePin(pin.id)}
                aria-label="Delete text annotation"
                className="absolute right-0.5 top-0.5 inline-flex h-5 w-5 items-center justify-center rounded text-gray-700/70 opacity-100 hover:bg-black/10 hover:text-gray-900 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
