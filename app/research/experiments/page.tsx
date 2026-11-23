"use client";

import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { Card, PageHeader, InfoRow } from "@/components/ui";
import { C, DemoBanner, SERIES, axisProps, tooltipProps } from "@/components/charts";
import { experiments } from "@/lib/research-data";

export default function Experiments() {
  const [focus, setFocus] = useState(experiments[0].id);
  const [compare, setCompare] = useState<string[]>([experiments[0].id, experiments[1].id]);
  const exp = experiments.find((e) => e.id === focus)!;
  const lossData = exp.train.map((t, i) => ({ epoch: i + 1, train: t, val: exp.val[i] }));
  const cmp = experiments.filter((e) => compare.includes(e.id));
  const maxEp = Math.max(...cmp.map((e) => e.epochs), 1);
  const cmpData = Array.from({ length: maxEp }, (_, i) => {
    const row: Record<string, number> = { epoch: i + 1 };
    cmp.forEach((e) => { if (e.val[i] !== undefined) row[e.id] = e.val[i]; });
    return row;
  });

  const toggle = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 4 ? c : [...c, id]));

  return (
    <>
      <PageHeader title="Training experiments" subtitle="Track runs, losses and metrics. Select rows to compare." />
      <DemoBanner />
      <Card bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead className="border-b border-line bg-surface2">
              <tr><th className="th">Compare</th><th className="th">ID</th><th className="th">Name</th><th className="th">Architecture</th><th className="th">Epochs</th><th className="th">Final train loss</th><th className="th">Final val loss</th><th className="th">Best val metric</th><th className="th">Split</th><th className="th">Date</th><th className="th">Version</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {experiments.map((e) => (
                <tr key={e.id} onClick={() => setFocus(e.id)} className={`cursor-pointer ${focus === e.id ? "bg-medblue/10" : "hover:bg-surface2"}`}>
                  <td className="td" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" className="accent-teal" checked={compare.includes(e.id)} onChange={() => toggle(e.id)} /></td>
                  <td className="td font-mono text-xs">{e.id}</td>
                  <td className="td font-medium">{e.name}{e.status === "Discarded" && <span className="ml-2 rounded bg-red-500/15 px-1.5 text-[10px] text-red-400">discarded</span>}</td>
                  <td className="td text-muted">{e.arch}</td>
                  <td className="td font-mono">{e.epochs}</td>
                  <td className="td font-mono">{e.train[e.train.length - 1].toFixed(3)}</td>
                  <td className="td font-mono">{e.val[e.val.length - 1].toFixed(3)}</td>
                  <td className="td font-mono">{e.bestVal}</td>
                  <td className={`td text-xs ${e.split.includes("invalid") ? "text-red-400" : "text-muted"}`}>{e.split}</td>
                  <td className="td text-muted">{e.date}</td>
                  <td className="td text-xs">{e.version}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={`${exp.id} — training vs validation loss`}>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={lossData}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" />
                <XAxis dataKey="epoch" {...axisProps} />
                <YAxis {...axisProps} width={40} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 11 }} verticalAlign="top" />
                <Line dataKey="train" name="Training loss" stroke={C.blue} dot={false} strokeWidth={2} />
                <Line dataKey="val" name="Validation loss" stroke={C.amber} dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Run details">
          <div className="divide-y divide-line">
            <InfoRow label="Experiment" value={exp.name} />
            <InfoRow label="Task" value={exp.task} />
            <InfoRow label="Architecture" value={exp.arch} />
            <InfoRow label="Epochs" value={exp.epochs} />
            <InfoRow label="Optimizer" value="AdamW · lr 1e-4" />
            <InfoRow label="Batch size" value="16" />
            <InfoRow label="Train metric" value={exp.task === "Segmentation" ? "Dice 0.951" : "Acc 0.912"} />
            <InfoRow label="Val metric" value={exp.bestVal} />
            <InfoRow label="Dataset split" value={<span className="text-xs">{exp.split}</span>} />
            <InfoRow label="Model version" value={<span className="text-xs">{exp.version}</span>} />
          </div>
          {exp.status === "Discarded" && <p className="mt-3 rounded-lg bg-red-500/10 p-2.5 text-xs text-red-300">Image-level random split leaked patients across splits — scores are inflated and the run is excluded.</p>}
        </Card>
        <Card className="lg:col-span-3" title={`Experiment comparison — validation loss (${cmp.length} selected, max 4)`}>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={cmpData}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" />
                <XAxis dataKey="epoch" {...axisProps} />
                <YAxis {...axisProps} width={40} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 11 }} verticalAlign="top" />
                {cmp.map((e, i) => <Line key={e.id} dataKey={e.id} name={`${e.id} ${e.name}`} stroke={SERIES[i % SERIES.length]} dot={false} strokeWidth={2} connectNulls />)}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </>
  );
}
