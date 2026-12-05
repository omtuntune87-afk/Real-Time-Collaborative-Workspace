"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser } from "lucide-react";
import type { Stroke } from "@/lib/types";

interface WhiteboardProps {
  /** Latest strokes stored in Supabase (initial load and remote updates). */
  strokes: Stroke[] | null;
  onSave: (strokes: Stroke[]) => void;
  fileName: string;
}

const PALETTE = [
  { name: "Blue", value: "#2563eb" },
  { name: "Red", value: "#dc2626" },
  { name: "Green", value: "#16a34a" },
  { name: "Yellow", value: "#eab308" },
  { name: "Black", value: "#111827" },
];

const LOCAL_QUIET_MS = 1500;

function paint(
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  dpr: number
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of strokes) {
    if (s.points.length === 0) continue;
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.size;
    if (s.points.length === 1) {
      ctx.beginPath();
      ctx.arc(s.points[0][0] * w, s.points[0][1] * h, s.size / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(s.points[0][0] * w, s.points[0][1] * h);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i][0] * w, s.points[i][1] * h);
    }
    ctx.stroke();
  }
}

export default function Whiteboard({ strokes, onSave, fileName }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>(Array.isArray(strokes) ? strokes : []);
  const currentRef = useRef<Stroke | null>(null);
  const lastLocalEdit = useRef(0);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;
  const [color, setColor] = useState(PALETTE[0].value);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const all = currentRef.current
      ? [...strokesRef.current, currentRef.current]
      : strokesRef.current;
    paint(canvas, all, dpr);
  }, []);

  // Keep the canvas bitmap sized to its container.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [redraw]);

  // Apply incoming remote changes.
  useEffect(() => {
    if (!Array.isArray(strokes)) return;
    if (currentRef.current) return;
    if (Date.now() - lastLocalEdit.current < LOCAL_QUIET_MS) return;
    if (JSON.stringify(strokes) === JSON.stringify(strokesRef.current)) return;
    strokesRef.current = strokes;
    redraw();
  }, [strokes, redraw]);

  const toPoint = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    ];
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    currentRef.current = { color, size: 3, points: [toPoint(e)] };
    lastLocalEdit.current = Date.now();
    redraw();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cur = currentRef.current;
    if (!cur) return;
    cur.points.push(toPoint(e));
    redraw();
  };

  const finishStroke = () => {
    const cur = currentRef.current;
    if (!cur) return;
    currentRef.current = null;
    strokesRef.current = [...strokesRef.current, cur];
    lastLocalEdit.current = Date.now();
    redraw();
    onSaveRef.current(strokesRef.current);
  };

  const clearCanvas = () => {
    strokesRef.current = [];
    currentRef.current = null;
    lastLocalEdit.current = Date.now();
    redraw();
    onSaveRef.current([]);
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${fileName || "whiteboard"}.png`;
    a.click();
  };

  return (
    <div className="flex h-full min-h-[480px] w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-800">
          {PALETTE.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={c.name}
              title={c.name}
              onClick={() => setColor(c.value)}
              className={`h-6 w-6 rounded-full border-2 transition-transform ${
                color === c.value
                  ? "scale-110 border-indigo-500"
                  : "border-white dark:border-neutral-800"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={clearCanvas}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700"
        >
          <Eraser size={14} /> Clear Canvas
        </button>
        <button
          type="button"
          onClick={exportPng}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700"
        >
          <Download size={14} /> Export PNG
        </button>
      </div>
      <div
        ref={wrapRef}
        className="relative min-h-[420px] flex-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-neutral-700"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>
    </div>
  );
}
