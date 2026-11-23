"use client";

import { useState } from "react";
import { Database, ShieldCheck, Lock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { Card, PageHeader, InfoRow } from "@/components/ui";
import { C, DemoBanner, axisProps, tooltipProps, SERIES, MetricTile } from "@/components/charts";
import { datasets, classDist, qualityDist, viewDist, phaseDist, splits } from "@/lib/research-data";

function Donut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
            {data.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}
          </Pie>
          <Tooltip {...tooltipProps} />
          <Legend wrapperStyle={{ fontSize: 11, color: C.axis }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Datasets() {
  const [sel, setSel] = useState("camus");
  const ds = datasets.find((d) => d.id === sel)!;
  const active = ds.status === "Active";

  return (
    <>
      <PageHeader title="Dataset explorer" subtitle="Reference datasets available to the pipeline." />
      <DemoBanner text="Counts approximate the public CAMUS structure; class labels and quality splits are illustrative." />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {datasets.map((d) => (
          <button key={d.id} onClick={() => setSel(d.id)} className={`card p-4 text-left transition ${sel === d.id ? "ring-2 ring-teal" : "hover:bg-surface2"}`}>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold"><Database className="h-4 w-4 text-sky-400" /> {d.name}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${d.status === "Active" ? "bg-teal/15 text-teal" : "bg-white/5 text-muted"}`}>{d.status}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-xs text-muted">{d.description}</p>
          </button>
        ))}
      </div>

      {!active ? (
        <Card><div className="flex items-center gap-3 p-6 text-sm text-muted"><Lock className="h-5 w-5" /> {ds.name} is a {ds.status.toLowerCase()} integration. It will appear here once the data loader and labels are configured in Pipeline Config.</div></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MetricTile label="Images" value="2,000" sub="2D frames (ED+ES × 2CH+4CH)" />
            <MetricTile label="Patients" value="500" sub="4 frames per patient" />
            <MetricTile label="Categories" value={classDist.length} sub="configurable labels" />
            <MetricTile label="Annotated structures" value="3" sub="LV endo · LV myo · LA" />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card title="Class distribution">
              <div className="h-52">
                <ResponsiveContainer>
                  <BarChart data={classDist}>
                    <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" {...axisProps} />
                    <YAxis {...axisProps} width={36} />
                    <Tooltip {...tooltipProps} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>{classDist.map((_, i) => <Cell key={i} fill={SERIES[i]} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title="Image quality distribution"><Donut data={qualityDist} /></Card>
            <Card title="View & phase distribution">
              <div className="grid grid-cols-2">
                <div><p className="text-center text-xs text-muted">View</p><Donut data={viewDist} /></div>
                <div><p className="text-center text-xs text-muted">Phase</p><Donut data={phaseDist} /></div>
              </div>
            </Card>

            <Card className="lg:col-span-2" title={<span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal" /> Dataset split — patient-level separation</span>}>
              <div className="mb-4 flex h-8 overflow-hidden rounded-lg text-xs font-semibold text-white">
                {splits.map((s, i) => <div key={s.split} className="flex items-center justify-center" style={{ width: `${s.pct}%`, background: SERIES[i] }}>{s.split} {s.pct}%</div>)}
              </div>
              <table className="w-full">
                <thead className="border-b border-line"><tr><th className="th">Split</th><th className="th">Patients</th><th className="th">Images</th><th className="th">Share</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {splits.map((s) => <tr key={s.split}><td className="td font-medium">{s.split}</td><td className="td font-mono">{s.patients}</td><td className="td font-mono">{s.images}</td><td className="td font-mono">{s.pct}%</td></tr>)}
                </tbody>
              </table>
              <p className="mt-3 rounded-lg bg-teal/10 p-3 text-xs text-teal">
                All frames from a given patient are assigned to exactly one split, preventing data leakage between train / validation / test. (See EXP-010 for the inflated scores of an image-level random split.)
              </p>
            </Card>

            <Card title="Dataset metadata">
              <div className="divide-y divide-line">
                <InfoRow label="Name" value={ds.name} />
                <InfoRow label="Modality" value="2D echocardiography" />
                <InfoRow label="Source format" value={<span className="text-xs">{ds.format}</span>} />
                <InfoRow label="Resolution" value={<span className="text-xs">{ds.resolution}</span>} />
                <InfoRow label="Views" value="Apical 2CH, 4CH" />
                <InfoRow label="Phases" value="ED, ES" />
                <InfoRow label="Annotations" value="Expert manual masks" />
                <InfoRow label="Pipeline usage" value="4CH active, 2CH future" />
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
