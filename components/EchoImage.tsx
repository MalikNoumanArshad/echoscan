"use client";

import React, { useId } from "react";
import type { Phase, View } from "@/lib/types";

/**
 * Procedurally generated ILLUSTRATIVE apical echo frame (SVG).
 * Not a real ultrasound image and not a real model output — used as a
 * representative visual so the prototype works without patient data.
 */

export type EchoMode = "original" | "overlay" | "mask";
export interface EchoLayers {
  endo?: boolean;
  myo?: boolean;
  la?: boolean;
}

function rng(seed: number) {
  let a = seed * 9973 + 17;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lvPath(cx: number, cy: number, rx: number, ry: number) {
  return `M ${cx - rx} ${cy + ry * 0.8}
    C ${cx - rx} ${cy - ry * 0.3}, ${cx - rx * 0.55} ${cy - ry}, ${cx} ${cy - ry}
    C ${cx + rx * 0.55} ${cy - ry}, ${cx + rx} ${cy - ry * 0.3}, ${cx + rx} ${cy + ry * 0.8}
    Q ${cx} ${cy + ry * 1.02}, ${cx - rx} ${cy + ry * 0.8} Z`;
}

export interface Geometry {
  lv: { cx: number; cy: number; rx: number; ry: number };
  la: { cx: number; cy: number; rx: number; ry: number };
  rv?: { cx: number; cy: number; rx: number; ry: number };
  ra?: { cx: number; cy: number; rx: number; ry: number };
}

export function geometry(seed: number, view: View, phase: Phase, jitter = 0): Geometry {
  const r = rng(seed);
  const j = (n: number) => (r() - 0.5) * n;
  const es = phase === "ES";
  const pr = rng(seed + 1000 + jitter);
  const pj = (n: number) => (jitter ? (pr() - 0.5) * n : 0);
  const lvCx = (view === "4CH" ? 238 : 206) + j(8);
  const lv = {
    cx: lvCx + pj(5),
    cy: 150 + j(8) + (es ? 8 : 0) + pj(4),
    rx: (es ? 31 : 40) + j(6) + pj(5),
    ry: (es ? 76 : 88) + j(8) + pj(6),
  };
  const la = { cx: lvCx - 4 + j(6), cy: 270 + j(6), rx: 34 + j(6) + (es ? 4 : 0), ry: 28 + j(4) + (es ? 3 : 0) };
  if (view === "2CH") return { lv, la };
  return {
    lv,
    la,
    rv: { cx: 163 + j(6), cy: 160 + j(6), rx: 28 + j(4), ry: 70 + j(6) },
    ra: { cx: 166 + j(6), cy: 268 + j(5), rx: 29 + j(4), ry: 27 + j(4) },
  };
}

interface Props {
  seed: number;
  view?: View;
  phase?: Phase;
  mode?: EchoMode;
  layers?: EchoLayers;
  opacity?: number;
  /** Show the ground-truth contour (research portal) in addition to prediction. */
  showGroundTruth?: boolean;
  showPrediction?: boolean;
  /** Which geometry the filled mask uses (ground truth vs model prediction). */
  source?: "pred" | "gt";
  imageUrl?: string;
  className?: string;
  label?: boolean;
}

export default function EchoImage({
  seed,
  view = "4CH",
  phase = "ED",
  mode = "original",
  layers = { endo: true, myo: true, la: false },
  opacity = 0.45,
  showGroundTruth = false,
  showPrediction = true,
  source = "pred",
  imageUrl,
  className = "",
  label = true,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const gt = geometry(seed, view, phase);
  const pred = geometry(seed, view, phase, 7); // prediction = GT + small perturbation
  const r = rng(seed + 5);
  const sector = "M200 16 L400 300 A 300 300 0 0 1 0 300 Z";
  const myoPath = (g: Geometry) => lvPath(g.lv.cx, g.lv.cy - 6, g.lv.rx + 12, g.lv.ry + 13) + " " + lvPath(g.lv.cx, g.lv.cy, g.lv.rx, g.lv.ry);

  const shapes = (g: Geometry, kind: "fill" | "outline") => {
    const fillOp = mode === "mask" ? 1 : opacity;
    if (kind === "outline")
      return (
        <g fill="none" strokeWidth={2} strokeDasharray="5 3">
          {layers.endo && <path d={lvPath(g.lv.cx, g.lv.cy, g.lv.rx, g.lv.ry)} stroke="#4ADE80" />}
          {layers.myo && <path d={lvPath(g.lv.cx, g.lv.cy - 6, g.lv.rx + 12, g.lv.ry + 13)} stroke="#4ADE80" strokeOpacity={0.7} />}
          {layers.la && <ellipse cx={g.la.cx} cy={g.la.cy} rx={g.la.rx} ry={g.la.ry} stroke="#4ADE80" strokeOpacity={0.7} />}
        </g>
      );
    return (
      <g>
        {layers.myo && <path d={myoPath(g)} fillRule="evenodd" fill="#2878B8" fillOpacity={fillOp} stroke="#5AA8E6" strokeWidth={mode === "mask" ? 0 : 1} />}
        {layers.endo && <path d={lvPath(g.lv.cx, g.lv.cy, g.lv.rx, g.lv.ry)} fill="#20A48A" fillOpacity={fillOp} stroke="#3EE0BE" strokeWidth={mode === "mask" ? 0 : 1.5} />}
        {layers.la && <ellipse cx={g.la.cx} cy={g.la.cy} rx={g.la.rx} ry={g.la.ry} fill="#F59E0B" fillOpacity={fillOp} stroke="#FBBF24" strokeWidth={mode === "mask" ? 0 : 1} />}
      </g>
    );
  };

  const chambers = (g: Geometry) => (
    <>
      <path d={lvPath(g.lv.cx, g.lv.cy, g.lv.rx, g.lv.ry)} />
      <ellipse cx={g.la.cx} cy={g.la.cy} rx={g.la.rx} ry={g.la.ry} />
      {g.rv && <ellipse cx={g.rv.cx} cy={g.rv.cy} rx={g.rv.rx} ry={g.rv.ry} />}
      {g.ra && <ellipse cx={g.ra.cx} cy={g.ra.cy} rx={g.ra.rx} ry={g.ra.ry} />}
    </>
  );

  return (
    <svg viewBox="0 0 400 340" className={`block h-full w-full select-none bg-black ${className}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={`sec-${uid}`}>
          <path d={sector} />
        </clipPath>
        <filter id={`spk-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.32" numOctaves={2} seed={seed} />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.62" />
        </filter>
        <filter id={`blr-${uid}`}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`blr2-${uid}`}>
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <radialGradient id={`dep-${uid}`} cx="200" cy="16" r="320" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity=".15" />
          <stop offset="1" stopColor="#000" stopOpacity=".7" />
        </radialGradient>
      </defs>

      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <image href={imageUrl} x="0" y="0" width="400" height="340" preserveAspectRatio="xMidYMid meet" />
      ) : (
        mode !== "mask" && (
          <g clipPath={`url(#sec-${uid})`}>
            <rect width="400" height="340" fill="#30363d" />
            <rect width="400" height="340" filter={`url(#spk-${uid})`} opacity={0.75} />
            {/* myocardial walls — brighter echoes */}
            <g filter={`url(#blr2-${uid})`} stroke="#d6dbe1" strokeOpacity={0.55} fill="none" strokeWidth={9}>
              <path d={lvPath(gt.lv.cx, gt.lv.cy - 5, gt.lv.rx + 6, gt.lv.ry + 7)} />
              {gt.rv && <ellipse cx={gt.rv.cx} cy={gt.rv.cy} rx={gt.rv.rx + 4} ry={gt.rv.ry + 4} />}
            </g>
            {/* blood pools — anechoic */}
            <g fill="#050608" fillOpacity={0.93} filter={`url(#blr-${uid})`}>
              {chambers(gt)}
            </g>
            {/* valve leaflets */}
            <g stroke="#e5e7eb" strokeOpacity={0.6} strokeWidth={2.5} filter={`url(#blr2-${uid})`}>
              <line x1={gt.lv.cx - 26} y1={232 + r() * 6} x2={gt.lv.cx - 8} y2={242} />
              <line x1={gt.lv.cx + 26} y1={232 + r() * 6} x2={gt.lv.cx + 8} y2={244} />
            </g>
            <rect width="400" height="340" fill={`url(#dep-${uid})`} />
          </g>
        )
      )}

      {mode === "mask" && <rect width="400" height="340" fill="#000" />}
      {mode !== "original" && (
        <>
          {showPrediction && shapes(source === "gt" ? gt : pred, "fill")}
          {showGroundTruth && shapes(gt, "outline")}
        </>
      )}

      {/* sector outline + depth ticks */}
      {!imageUrl && <path d={sector} fill="none" stroke="#ffffff" strokeOpacity={0.12} />}
      {!imageUrl &&
        [60, 120, 180, 240].map((y) => (
          <g key={y}>
            <line x1="392" x2="398" y1={y + 20} y2={y + 20} stroke="#9ca3af" strokeOpacity={0.6} />
            <text x="388" y={y + 23} fontSize="8" fill="#9ca3af" textAnchor="end">
              {y / 20}
            </text>
          </g>
        ))}
      {label && (
        <>
          <text x="8" y="14" fontSize="9" fill="#9ca3af" fontFamily="monospace">
            {view} · {phase}
          </text>
          <text x="392" y="14" fontSize="9" fill="#9ca3af" fontFamily="monospace" textAnchor="end">
            {imageUrl ? "UPLOADED IMAGE" : "ILLUSTRATIVE SAMPLE"}
          </text>
          {mode !== "original" && (
            <text x="8" y="334" fontSize="8.5" fill="#fbbf24" fontFamily="monospace">
              {imageUrl ? "SIMULATED OVERLAY — NOT A MODEL OUTPUT" : "DEMO MASK — NOT A REAL MODEL OUTPUT"}
            </text>
          )}
        </>
      )}
    </svg>
  );
}
