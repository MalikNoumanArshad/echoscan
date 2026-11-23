"use client";

import React from "react";
import { Bot, Stethoscope } from "lucide-react";
import EchoImage from "./EchoImage";
import { Card, DemoTag, InfoRow, ModuleBadge, NotAvailable } from "./ui";
import type { Review, Scan } from "@/lib/types";
import { fmtDateTime } from "@/lib/store";

export function ScanThumb({ scan, className = "h-12 w-14" }: { scan: Scan; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-lg bg-black ${className}`}>
      <EchoImage seed={scan.seed} view={scan.view} phase={scan.phase === "Not specified" ? "ED" : scan.phase} imageUrl={scan.imageDataUrl} label={false} />
    </div>
  );
}

export const labelTone = (label?: string) =>
  label === "Normal" ? "text-teal" : label === "Borderline" ? "text-amber-500" : label === "Abnormal" ? "text-red-500" : "text-ink";
const barTone = (label?: string) => (label === "Normal" ? "bg-teal" : label === "Borderline" ? "bg-amber-400" : label === "Abnormal" ? "bg-red-500" : "bg-medblue");

export function ConfidenceBar({ value, label }: { value: number; label?: string }) {
  return (
    <div>
      <div className="h-2 overflow-hidden rounded-full bg-surface2 ring-1 ring-line">
        <div className={`h-full rounded-full ${barTone(label)}`} style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
    </div>
  );
}

/** AI output — always visually tagged as machine-generated. */
export function AiClassificationCard({ scan, detailed = false }: { scan: Scan; detailed?: boolean }) {
  const c = scan.classification;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-medblue" /> AI Classification
        </span>
      }
      actions={<DemoTag>Demo output</DemoTag>}
    >
      {!c ? (
        <NotAvailable />
      ) : c.status !== "done" ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Status</span>
          <ModuleBadge status={c.status} />
        </div>
      ) : (
        <>
          <p className="text-xs text-muted">Predicted class</p>
          <p className={`text-2xl font-semibold ${labelTone(c.label)}`}>{c.label}</p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-muted">Model confidence</span>
            <span className="font-semibold text-ink">{Math.round((c.confidence ?? 0) * 100)}%</span>
          </div>
          <div className="mt-1.5">
            <ConfidenceBar value={c.confidence ?? 0} label={c.label} />
          </div>
          {detailed && c.probs && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-medium text-muted">Class probabilities</p>
              {c.probs.map((p) => (
                <div key={p.label} className="grid grid-cols-[90px_1fr_40px] items-center gap-2 text-xs">
                  <span className="text-ink">{p.label}</span>
                  <ConfidenceBar value={p.p} label={p.label} />
                  <span className="text-right text-muted">{Math.round(p.p * 100)}%</span>
                </div>
              ))}
            </div>
          )}
          {detailed && (
            <div className="mt-4 divide-y divide-line border-t border-line">
              <InfoRow label="Model version" value={c.modelVersion} />
              <InfoRow label="Processing status" value={<ModuleBadge status={c.status} />} />
              <InfoRow label="Analysis timestamp" value={scan.analyzedAt ? fmtDateTime(scan.analyzedAt) : "—"} />
            </div>
          )}
        </>
      )}
    </Card>
  );
}

export function SegmentationStatusCard({ scan }: { scan: Scan }) {
  const s = scan.segmentation;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-medblue" /> LV Segmentation
        </span>
      }
    >
      <div className="divide-y divide-line">
        <InfoRow label="Status" value={s ? <ModuleBadge status={s.status} /> : <NotAvailable />} />
        <InfoRow label="Model" value={s?.modelVersion ?? "—"} />
        <InfoRow label="Labels" value="LV endo · LV myo · LA" />
      </div>
      {s?.error && <p className="mt-2 rounded-lg bg-red-500/10 p-2.5 text-xs text-red-500">{s.error}</p>}
      {s?.status === "failed" && scan.classification?.status === "done" && (
        <p className="mt-2 text-[11px] text-muted">Classification remains valid — modules run independently.</p>
      )}
    </Card>
  );
}

export function MeasurementsCard({ scan }: { scan: Scan }) {
  const m = scan.measurements;
  return (
    <Card title="Measurements" actions={m?.lvEndoArea ? <DemoTag>Demo value</DemoTag> : undefined}>
      <div className="divide-y divide-line">
        <InfoRow label="LV endocardial area" value={m?.lvEndoArea ?? <NotAvailable reason="Requires a successful segmentation and calibrated pixel spacing" />} />
        <InfoRow label="LV volume" value={m?.lvVolume ?? <NotAvailable reason="Requires biplane (2CH + 4CH) method — not supported yet" />} />
        <InfoRow label={`${scan.phase} measurement`} value={m?.lvEndoArea && scan.phase !== "Not specified" ? m.lvEndoArea : <NotAvailable reason="Phase must be specified" />} />
        <InfoRow label="Ejection fraction" value={m?.ef ?? <NotAvailable reason="Requires validated ED+ES volumes and clinical verification" />} />
      </div>
      <p className="mt-3 text-[11px] text-muted">EchoScan never estimates measurements it cannot validly compute.</p>
    </Card>
  );
}

/** Doctor-authored content — visually distinct from AI output. */
export function DoctorReviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return <p className="text-sm text-muted">No doctor review yet.</p>;
  return (
    <ol className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-xl border-l-4 border-indigo-400 bg-indigo-500/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
              <Stethoscope className="h-4 w-4 text-indigo-500" /> {r.doctor}
            </p>
            <span className="text-[11px] text-muted">{fmtDateTime(r.date)}</span>
          </div>
          <span className="mt-1 inline-block rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-500">{r.action}</span>
          {r.observations && (
            <p className="mt-2 text-sm text-ink">
              <span className="text-muted">Observations: </span>
              {r.observations}
            </p>
          )}
          {r.notes && (
            <p className="mt-1 text-sm text-ink">
              <span className="text-muted">Notes: </span>
              {r.notes}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
