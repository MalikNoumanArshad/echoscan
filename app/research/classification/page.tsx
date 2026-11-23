"use client";

import { useState } from "react";
import { Play, Loader2, Plus, X, Settings2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import { Card, PageHeader, InfoRow, ModuleBadge, DemoTag } from "@/components/ui";
import EchoImage from "@/components/EchoImage";
import { C, axisProps, tooltipProps, SERIES, DemoBanner } from "@/components/charts";
import { SAMPLES } from "@/lib/samples";
import { models } from "@/lib/research-data";
import { ACTIVE_TASK } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import type { ModuleStatus } from "@/lib/types";

export default function Classification() {
  const { toast } = useStore();
  const clsModels = models.filter((m) => m.task === "Classification" && m.status !== "Planned");
  const [sample, setSample] = useState(SAMPLES[2]);
  const [model, setModel] = useState(`${clsModels[0].name} ${clsModels[0].version}`);
  const [labels, setLabels] = useState<string[]>(ACTIVE_TASK.labels);
  const [newLabel, setNewLabel] = useState("");
  const [status, setStatus] = useState<ModuleStatus>("pending");
  const [result, setResult] = useState<{ label: string; p: number }[] | null>(null);
  const [latency, setLatency] = useState(0);

  const run = () => {
    if (labels.length < 2) return toast("Configure at least two output labels", "error");
    setStatus("running");
    setResult(null);
    setTimeout(() => {
      // deterministic pseudo-softmax from seed + labels (demo only)
      const raw = labels.map((_, i) => Math.exp(Math.sin(sample.seed * (i + 1.7)) * 2));
      const sum = raw.reduce((a, b) => a + b, 0);
      setResult(labels.map((l, i) => ({ label: l, p: +(raw[i] / sum).toFixed(3) })));
      setLatency(110 + (sample.seed % 60));
      setStatus("done");
    }, 1100);
  };

  const top = result ? [...result].sort((a, b) => b.p - a.p)[0] : null;

  return (
    <>
      <PageHeader title="Classification module" subtitle="Run the classifier on a dataset frame and inspect the probability distribution." />
      <DemoBanner text="Inference is simulated — probabilities are generated deterministically for demonstration." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Image input">
          <div className="overflow-hidden rounded-xl bg-black"><EchoImage seed={sample.seed} view={sample.view} phase={sample.phase} /></div>
          <label className="label mt-3">Sample</label>
          <select className="input" value={sample.id} onChange={(e) => { setSample(SAMPLES.find((s) => s.id === e.target.value)!); setStatus("pending"); setResult(null); }}>
            {SAMPLES.map((s) => <option key={s.id} value={s.id}>{s.id} · {s.view} {s.phase} · {s.quality}</option>)}
          </select>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Settings2 className="h-4 w-4" /> Configuration</span>}>
          <label className="label">Model</label>
          <select className="input" value={model} onChange={(e) => setModel(e.target.value)}>
            {clsModels.map((m) => <option key={m.version}>{m.name} {m.version}</option>)}
          </select>
          <label className="label mt-4">Task</label>
          <input className="input" value={ACTIVE_TASK.name} readOnly />
          <label className="label mt-4">Output labels (configurable)</label>
          <div className="flex flex-wrap gap-2">
            {labels.map((l) => (
              <span key={l} className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-xs ring-1 ring-line">
                {l}
                <button onClick={() => setLabels(labels.filter((x) => x !== l))} aria-label={`Remove ${l}`}><X className="h-3 w-3 text-muted hover:text-red-400" /></button>
              </span>
            ))}
          </div>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = newLabel.trim(); if (v && !labels.includes(v)) setLabels([...labels, v]); setNewLabel(""); }}>
            <input className="input" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Add label…" />
            <button className="btn-ghost"><Plus className="h-4 w-4" /></button>
          </form>
          <p className="mt-2 text-[11px] text-muted">Labels are task configuration — not hard-coded to echocardiography.</p>
          <button onClick={run} disabled={status === "running"} className="btn-teal mt-5 w-full">
            {status === "running" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Run inference
          </button>
        </Card>

        <Card title="Output" actions={result ? <DemoTag>Demo output</DemoTag> : undefined}>
          <div className="divide-y divide-line">
            <InfoRow label="Inference status" value={<ModuleBadge status={status} />} />
            <InfoRow label="Predicted class" value={top ? <span className="text-lg text-teal">{top.label}</span> : "—"} />
            <InfoRow label="Confidence" value={top ? <span className="font-mono">{(top.p * 100).toFixed(1)}%</span> : "—"} />
            <InfoRow label="Model version" value={<span className="text-xs">{model}</span>} />
            <InfoRow label="Latency" value={result ? <span className="font-mono">{latency} ms</span> : "—"} />
          </div>
          <p className="mb-1 mt-4 text-xs font-medium text-muted">Class probability distribution</p>
          <div className="h-48">
            {result ? (
              <ResponsiveContainer>
                <BarChart data={result} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid stroke={C.grid} strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 1]} {...axisProps} />
                  <YAxis type="category" dataKey="label" {...axisProps} width={80} />
                  <Tooltip {...tooltipProps} />
                  <Bar dataKey="p" radius={[0, 6, 6, 0]}>{result.map((r, i) => <Cell key={i} fill={r === top ? C.teal : SERIES[(i + 3) % SERIES.length]} fillOpacity={r === top ? 1 : 0.5} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-line text-sm text-muted">{status === "running" ? "Running…" : "Run inference to see results"}</div>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
