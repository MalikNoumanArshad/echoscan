"use client";

import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, BarChart, Bar } from "recharts";
import { Card, PageHeader } from "@/components/ui";
import { C, DemoBanner, MetricTile, axisProps, tooltipProps } from "@/components/charts";
import { classwise, confusion, metrics, pr, roc } from "@/lib/research-data";

export default function Performance() {
  const [split, setSplit] = useState("Test");
  const max = Math.max(...confusion.matrix.flat());
  const k = split === "Validation" ? 1.012 : 1; // small demo shift between splits
  const m = (v: number) => Math.min(0.999, v * k).toFixed(3);

  return (
    <>
      <PageHeader
        title="Model performance"
        subtitle="echo-cls-resnet18 v0.3.1 · CAMUS 4CH · patient-level split"
        actions={
          <select className="input w-auto" value={split} onChange={(e) => setSplit(e.target.value)}>
            <option>Test</option>
            <option>Validation</option>
          </select>
        }
      />
      <DemoBanner text="SAMPLE METRICS — these values are placeholders until connected to real experiment outputs." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <MetricTile label="Accuracy" value={m(metrics.accuracy)} sub={`${split} split`} />
        <MetricTile label="Precision (macro)" value={m(metrics.precision)} />
        <MetricTile label="Recall (macro)" value={m(metrics.recall)} />
        <MetricTile label="F1-score (macro)" value={m(metrics.f1)} />
        <MetricTile label="ROC AUC (macro)" value={m(metrics.auc)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Confusion matrix">
          <div className="overflow-x-auto">
            <div className="mx-auto w-fit">
              <div className="mb-1 ml-24 text-center text-[11px] text-muted">Predicted</div>
              <div className="flex">
                <div className="flex w-6 items-center justify-center"><span className="-rotate-90 whitespace-nowrap text-[11px] text-muted">Actual</span></div>
                <div>
                  <div className="ml-[72px] grid grid-cols-3 gap-1">
                    {confusion.labels.map((l) => <p key={l} className="w-20 truncate text-center text-[11px] text-muted">{l}</p>)}
                  </div>
                  {confusion.matrix.map((row, i) => (
                    <div key={i} className="mt-1 flex items-center gap-1">
                      <p className="w-[68px] truncate text-right text-[11px] text-muted">{confusion.labels[i]}</p>
                      {row.map((v, j) => (
                        <div key={j} className="flex h-16 w-20 items-center justify-center rounded-lg font-mono text-sm font-semibold" style={{ background: i === j ? `rgba(45,197,166,${0.15 + (v / max) * 0.75})` : `rgba(248,113,113,${0.08 + (v / max) * 1.2})`, color: v / max > 0.5 ? "#06281F" : "#E2E8F0" }}>
                          {v}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Class-wise performance" bodyClass="p-0">
          <table className="w-full">
            <thead className="border-b border-line bg-surface2"><tr><th className="th">Class</th><th className="th">Precision</th><th className="th">Recall</th><th className="th">F1</th><th className="th">Support</th></tr></thead>
            <tbody className="divide-y divide-line font-mono">
              {classwise.map((c) => <tr key={c.cls}><td className="td font-sans font-medium">{c.cls}</td><td className="td">{c.precision.toFixed(2)}</td><td className="td">{c.recall.toFixed(2)}</td><td className="td">{c.f1.toFixed(2)}</td><td className="td">{c.support}</td></tr>)}
            </tbody>
          </table>
          <div className="h-48 p-4">
            <ResponsiveContainer>
              <BarChart data={classwise}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="cls" {...axisProps} />
                <YAxis domain={[0.5, 1]} {...axisProps} width={32} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="precision" fill={C.blue} radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" fill={C.teal} radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1" fill={C.amber} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="ROC curve (one-vs-rest)">
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={roc}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" />
                <XAxis dataKey="fpr" type="number" domain={[0, 1]} {...axisProps} label={{ value: "False positive rate", position: "insideBottom", offset: -2, fill: C.axis, fontSize: 11 }} />
                <YAxis domain={[0, 1]} {...axisProps} width={32} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 11 }} verticalAlign="top" />
                <Line dataKey="Normal" stroke={C.teal} dot={false} strokeWidth={2} />
                <Line dataKey="Borderline" stroke={C.amber} dot={false} strokeWidth={2} />
                <Line dataKey="Abnormal" stroke={C.red} dot={false} strokeWidth={2} />
                <Line dataKey="chance" stroke={C.axis} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Precision–recall curve">
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={pr}>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" />
                <XAxis dataKey="recall" type="number" domain={[0, 1]} {...axisProps} label={{ value: "Recall", position: "insideBottom", offset: -2, fill: C.axis, fontSize: 11 }} />
                <YAxis domain={[0.4, 1]} {...axisProps} width={32} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 11 }} verticalAlign="top" />
                <Line dataKey="Normal" stroke={C.teal} dot={false} strokeWidth={2} />
                <Line dataKey="Borderline" stroke={C.amber} dot={false} strokeWidth={2} />
                <Line dataKey="Abnormal" stroke={C.red} dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2" title="Validation metrics by epoch checkpoint" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] font-mono">
              <thead className="border-b border-line bg-surface2"><tr><th className="th">Checkpoint</th><th className="th">Val loss</th><th className="th">Val acc</th><th className="th">Val F1</th><th className="th">Val AUC</th><th className="th">Selected</th></tr></thead>
              <tbody className="divide-y divide-line">
                {[[10, 0.612, 0.771, 0.752, 0.861], [20, 0.488, 0.812, 0.796, 0.884], [30, 0.421, 0.838, 0.818, 0.899], [34, 0.409, 0.846, 0.824, 0.905], [40, 0.427, 0.84, 0.82, 0.902]].map(([e, l, a, f, u]) => (
                  <tr key={e}><td className="td">epoch {e}</td><td className="td">{l.toFixed(3)}</td><td className="td">{a.toFixed(3)}</td><td className="td">{f.toFixed(3)}</td><td className="td">{u.toFixed(3)}</td><td className="td font-sans">{e === 34 ? <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs text-teal">best (early stop)</span> : ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
