"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card, PageHeader, InfoRow } from "@/components/ui";
import ImageViewport from "@/components/ImageViewport";
import EchoImage from "@/components/EchoImage";
import { C, DemoBanner, axisProps, tooltipProps } from "@/components/charts";
import { SAMPLES, histogram } from "@/lib/samples";

export default function Inspector() {
  const [sel, setSel] = useState(SAMPLES[0]);
  const hist = histogram(sel.seed);
  const mean = Math.round(hist.reduce((a, h) => a + h.bin * h.count, 0) / hist.reduce((a, h) => a + h.count, 0));

  return (
    <>
      <PageHeader title="Image inspector" subtitle="Inspect individual dataset frames and their metadata." />
      <DemoBanner text="Frames are procedurally generated illustrative samples standing in for CAMUS images." />
      <div className="grid gap-6 xl:grid-cols-[220px_1fr_320px]">
        <Card title="Samples" bodyClass="p-2">
          <div className="grid max-h-[620px] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-6 xl:grid-cols-2">
            {SAMPLES.map((s) => (
              <button key={s.id} onClick={() => setSel(s)} className={`overflow-hidden rounded-lg text-left ${sel.id === s.id ? "ring-2 ring-teal" : "opacity-70 hover:opacity-100"}`}>
                <div className="aspect-[400/340] bg-black"><EchoImage seed={s.seed} view={s.view} phase={s.phase} label={false} /></div>
                <p className="truncate px-1 py-0.5 font-mono text-[9px] text-muted">{s.id}</p>
              </button>
            ))}
          </div>
        </Card>
        <div className="overflow-hidden rounded-2xl border border-line">
          <ImageViewport seed={sel.seed} view={sel.view} phase={sel.phase} mode="original" layers={{}} opacity={0} />
        </div>
        <div className="space-y-4">
          <Card title="Image metadata">
            <div className="divide-y divide-line">
              <InfoRow label="Sample ID" value={<span className="font-mono text-xs">{sel.id}</span>} />
              <InfoRow label="Patient link" value={<span className="text-xs">Pseudonymised (hidden)</span>} />
              <InfoRow label="Original dims" value={<span className="font-mono">{sel.width}×{sel.height}</span>} />
              <InfoRow label="Model input" value={<span className="font-mono">256×256</span>} />
              <InfoRow label="File format" value="NIfTI → PNG (8-bit)" />
              <InfoRow label="Channels" value="1 (grayscale)" />
              <InfoRow label="Pixel spacing" value={<span className="font-mono">0.154 mm</span>} />
              <InfoRow label="Image quality" value={sel.quality} />
              <InfoRow label="View" value={sel.view} />
              <InfoRow label="Phase" value={sel.phase} />
              <InfoRow label="Split" value={sel.split} />
            </div>
          </Card>
          <Card title="Pixel intensity histogram">
            <div className="h-36">
              <ResponsiveContainer>
                <BarChart data={hist} barCategoryGap={1}>
                  <XAxis dataKey="bin" {...axisProps} interval={7} />
                  <YAxis hide />
                  <Tooltip {...tooltipProps} />
                  <Bar dataKey="count" fill={C.blue} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center font-mono text-xs">
              <div className="rounded bg-surface2 p-1.5"><p className="text-muted">min</p>0</div>
              <div className="rounded bg-surface2 p-1.5"><p className="text-muted">mean</p>{mean}</div>
              <div className="rounded bg-surface2 p-1.5"><p className="text-muted">max</p>255</div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
