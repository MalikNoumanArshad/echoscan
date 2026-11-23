"use client";

import React from "react";

/** Shared Recharts styling for the dark research portal. */
export const C = {
  blue: "#4A9BDB",
  teal: "#2DC5A6",
  amber: "#F5B14C",
  indigo: "#9AA5F8",
  red: "#F87171",
  grid: "#23364D",
  axis: "#8CA0B8",
};
export const SERIES = [C.blue, C.teal, C.amber, C.indigo, C.red];

export const axisProps = { tick: { fontSize: 11, fill: C.axis }, axisLine: false, tickLine: false } as const;
export const tooltipProps = {
  contentStyle: { background: "#132132", border: "1px solid #23364D", borderRadius: 10, fontSize: 12, color: "#E2E8F0" },
  labelStyle: { color: "#8CA0B8" },
  cursor: { fill: "rgba(255,255,255,0.04)" },
} as const;

export function MetricTile({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted">{sub}</p>}
    </div>
  );
}

export function DemoBanner({ text = "All statistics, metrics and charts on this page are demonstration values — not connected to real experiments." }: { text?: string }) {
  return (
    <div className="mb-5 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/[.06] px-3 py-2 text-xs text-amber-200">
      <span className="demo-tag">Demo data</span> {text}
    </div>
  );
}
