"use client";

import React, { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw, Move, Sun, Contrast, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import EchoImage, { type EchoLayers, type EchoMode } from "./EchoImage";
import type { Phase, View } from "@/lib/types";

/** Zoom / pan / window-level viewport around an EchoImage. */
export default function ImageViewport({
  seed, view, phase, imageUrl, mode, layers, opacity, showGroundTruth, showPrediction = true, compact = false,
}: {
  seed: number; view: View; phase: Phase; imageUrl?: string; mode: EchoMode; layers: EchoLayers; opacity: number; showGroundTruth?: boolean; showPrediction?: boolean; compact?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [bright, setBright] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const h = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.min(6, Math.max(0.5, +(z * (e.deltaY < 0 ? 1.1 : 0.9)).toFixed(2))));
    };
    el.addEventListener("wheel", h, { passive: false });
    return () => el.removeEventListener("wheel", h);
  }, []);

  const reset = () => { setZoom(1); setPos({ x: 0, y: 0 }); setBright(100); setContrast(100); };
  const pan = (dx: number, dy: number) => setPos((p) => ({ x: p.x + dx, y: p.y + dy }));
  const fullscreen = () => box.current?.requestFullscreen?.().catch(() => {});

  const Btn = ({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) => (
    <button onClick={onClick} title={title} aria-label={title} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white">{children}</button>
  );

  return (
    <div className="flex h-full flex-col">
      <div
        ref={box}
        className={`relative flex-1 cursor-grab overflow-hidden bg-black active:cursor-grabbing ${compact ? "min-h-[260px]" : "min-h-[320px] md:min-h-[460px]"}`}
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; }}
        onPointerMove={(e) => {
          const r = box.current!.getBoundingClientRect();
          setCursor({ x: Math.round(((e.clientX - r.left) / r.width) * 256), y: Math.round(((e.clientY - r.top) / r.height) * 256) });
          if (drag.current) setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => { drag.current = null; setCursor(null); }}
      >
        <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom})`, transition: drag.current ? "none" : "transform .15s ease-out", filter: `brightness(${bright}%) contrast(${contrast}%)` }}>
          <EchoImage seed={seed} view={view} phase={phase} imageUrl={imageUrl} mode={mode} layers={layers} opacity={opacity} showGroundTruth={showGroundTruth} showPrediction={showPrediction} />
        </div>
        <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/60 px-2 py-1 font-mono text-[10px] text-slate-300">
          {Math.round(zoom * 100)}% {cursor ? `· x ${cursor.x} y ${cursor.y}` : ""} · W/L {bright}/{contrast}
        </div>
      </div>
      {/* bottom toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-t border-white/10 bg-[#0d1722] px-2 py-1.5">
        <Btn onClick={() => setZoom((z) => Math.min(6, +(z * 1.25).toFixed(2)))} title="Zoom in"><ZoomIn className="h-4 w-4" /></Btn>
        <Btn onClick={() => setZoom((z) => Math.max(0.5, +(z / 1.25).toFixed(2)))} title="Zoom out"><ZoomOut className="h-4 w-4" /></Btn>
        <span className="mx-1 h-5 w-px bg-white/10" />
        <span className="hidden items-center text-slate-500 sm:flex" title="Drag image to pan"><Move className="h-4 w-4" /></span>
        <Btn onClick={() => pan(0, -30)} title="Pan up"><ArrowUp className="h-4 w-4" /></Btn>
        <Btn onClick={() => pan(0, 30)} title="Pan down"><ArrowDown className="h-4 w-4" /></Btn>
        <Btn onClick={() => pan(-30, 0)} title="Pan left"><ArrowLeft className="h-4 w-4" /></Btn>
        <Btn onClick={() => pan(30, 0)} title="Pan right"><ArrowRight className="h-4 w-4" /></Btn>
        <span className="mx-1 h-5 w-px bg-white/10" />
        <label className="flex items-center gap-1 px-1 text-slate-400" title="Brightness">
          <Sun className="h-4 w-4" />
          <input type="range" min={50} max={180} value={bright} onChange={(e) => setBright(+e.target.value)} className="w-16 accent-teal md:w-20" />
        </label>
        <label className="flex items-center gap-1 px-1 text-slate-400" title="Contrast">
          <Contrast className="h-4 w-4" />
          <input type="range" min={50} max={200} value={contrast} onChange={(e) => setContrast(+e.target.value)} className="w-16 accent-teal md:w-20" />
        </label>
        <div className="ml-auto flex items-center">
          <Btn onClick={fullscreen} title="Fullscreen"><Maximize2 className="h-4 w-4" /></Btn>
          <button onClick={reset} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"><RotateCcw className="h-3.5 w-3.5" /> Reset view</button>
        </div>
      </div>
    </div>
  );
}
