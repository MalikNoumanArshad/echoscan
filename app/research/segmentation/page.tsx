"use client";

import { useState } from "react";
import { Card, PageHeader, ModuleBadge } from "@/components/ui";
import EchoImage from "@/components/EchoImage";
import { DemoBanner, MetricTile } from "@/components/charts";
import { segSamples } from "@/lib/research-data";
import type { Phase, View } from "@/lib/types";

export default function Segmentation() {
  const [sel, setSel] = useState(segSamples[0]);
  const [layers, setLayers] = useState({ endo: true, myo: true, la: true });
  const v = sel.view as View;
  const p = sel.phase as Phase;

  const Panel = ({ title, tag, children }: { title: string; tag: string; children: React.ReactNode }) => (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <p className="text-xs font-semibold">{title}</p>
        <span className="rounded bg-surface2 px-1.5 py-0.5 text-[10px] text-muted ring-1 ring-line">{tag}</span>
      </div>
      <div className="bg-black">{children}</div>
    </div>
  );

  return (
    <>
      <PageHeader title="Segmentation module" subtitle="Compare ground-truth annotations with model predictions — lv-seg-unet v0.5.0." />
      <DemoBanner text="Masks and Dice/IoU scores are illustrative. Ground truth = expert annotation stand-in; prediction = simulated model output." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className="input w-auto" value={sel.id} onChange={(e) => setSel(segSamples.find((s) => s.id === e.target.value)!)}>
          {segSamples.map((s) => <option key={s.id} value={s.id}>{s.id} · {s.view} {s.phase} · {s.quality}</option>)}
        </select>
        <div className="flex flex-wrap gap-3 text-xs">
          {[["endo", "LV endocardium", "bg-teal"], ["myo", "LV myocardium", "bg-medblue"], ["la", "Left atrium", "bg-amber-500"]].map(([k, l, c]) => (
            <label key={k} className="flex cursor-pointer items-center gap-1.5">
              <input type="checkbox" className="accent-teal" checked={layers[k as keyof typeof layers]} onChange={(e) => setLayers({ ...layers, [k]: e.target.checked })} />
              <span className={`h-2.5 w-2.5 rounded-sm ${c}`} /> {l}
            </label>
          ))}
        </div>
        <span className="ml-auto flex items-center gap-2 text-xs text-muted">Status <ModuleBadge status="done" /></span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel title="Original image" tag="input"><EchoImage seed={sel.seed} view={v} phase={p} /></Panel>
        <Panel title="Ground truth mask" tag="expert annotation">
          <EchoImage seed={sel.seed} view={v} phase={p} mode="mask" layers={layers} source="gt" label={false} />
        </Panel>
        <Panel title="Predicted mask" tag="model output">
          <EchoImage seed={sel.seed} view={v} phase={p} mode="mask" layers={layers} />
        </Panel>
        <Panel title="Overlay comparison" tag="GT vs pred">
          <EchoImage seed={sel.seed} view={v} phase={p} mode="overlay" layers={layers} opacity={0.35} showGroundTruth />
        </Panel>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-green-400" /> Ground truth contour (dashed green)</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm bg-teal/60" /> Predicted region (filled)</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <MetricTile label="Dice — LV endo" value={sel.dice.toFixed(3)} />
        <MetricTile label="IoU — LV endo" value={sel.iou.toFixed(3)} />
        <MetricTile label="Dice — LV myo" value={sel.diceMyo.toFixed(3)} />
        <MetricTile label="Dice — LA" value={sel.diceLA.toFixed(3)} />
        <MetricTile label="Test-set mean Dice (endo)" value="0.904" sub="± 0.041 (n=200)" />
      </div>
      <Card className="mt-6" title="Other supported anatomical labels">
        <div className="flex flex-wrap gap-2 text-xs">
          {["Background", "LV endocardium", "LV myocardium", "Left atrium"].map((l) => <span key={l} className="rounded-full bg-teal/10 px-3 py-1 text-teal">{l} · active</span>)}
          {["Right ventricle", "Right atrium", "Thyroid nodule"].map((l) => <span key={l} className="rounded-full bg-surface2 px-3 py-1 text-muted ring-1 ring-line">{l} · future</span>)}
        </div>
      </Card>
    </>
  );
}
