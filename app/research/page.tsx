"use client";

import Link from "next/link";
import { Database, Tags, Boxes, FlaskConical, ArrowRight, Server } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from "recharts";
import { Card, PageHeader, StatCard } from "@/components/ui";
import { C, DemoBanner, axisProps, tooltipProps, SERIES } from "@/components/charts";
import { activity, classDist, experiments, metrics, models, systemStatus, logs } from "@/lib/research-data";
import { ACTIVE_TASK } from "@/lib/mock-data";

export default function ResearchDashboard() {
  const active = models.filter((m) => m.status === "Active");
  return (
    <>
      <PageHeader title="Research overview" subtitle={`Active task: ${ACTIVE_TASK.name}`} actions={<Link href="/research/experiments" className="btn-primary"><FlaskConical className="h-4 w-4" /> Experiments</Link>} />
      <DemoBanner />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Dataset images" value="2,000" hint="CAMUS · 500 patients" icon={<Database className="h-5 w-5" />} href="/research/datasets" />
        <StatCard label="Dataset categories" value={classDist.length} hint={classDist.map((c) => c.name).join(" · ")} icon={<Tags className="h-5 w-5" />} tone="teal" />
        <StatCard label="Active model versions" value={active.length} hint={active.map((m) => `${m.name} ${m.version}`).join(", ")} icon={<Boxes className="h-5 w-5" />} tone="amber" href="/research/registry" />
        <StatCard label="Total experiments" value={experiments.length} hint="1 discarded (leakage)" icon={<FlaskConical className="h-5 w-5" />} tone="navy" href="/research/experiments" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Model evaluation overview — echo-cls-resnet18 v0.3.1 (test split)" actions={<Link href="/research/performance" className="text-xs font-medium text-sky-400">Details →</Link>}>
          <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(metrics).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-surface2 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted">{k === "auc" ? "Macro AUC" : k}</p>
                  <p className="font-mono text-xl font-semibold">{v.toFixed(3)}</p>
                </div>
              ))}
              <div className="rounded-xl bg-surface2 p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted">Seg. Dice (LV endo)</p>
                <p className="font-mono text-xl font-semibold">0.904</p>
              </div>
            </div>
            <div className="h-56">
              <ResponsiveContainer>
                <BarChart data={Object.entries(metrics).map(([k, v]) => ({ k: k.toUpperCase(), v }))}>
                  <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="k" {...axisProps} />
                  <YAxis domain={[0.6, 1]} {...axisProps} width={32} />
                  <Tooltip {...tooltipProps} />
                  <Bar dataKey="v" radius={[6, 6, 0, 0]}>
                    {Object.keys(metrics).map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Server className="h-4 w-4" /> Processing status</span>}>
          <ul className="space-y-3">
            {systemStatus.map((s) => (
              <li key={s.name} className="flex items-start justify-between gap-3 text-sm">
                <div><p className="font-medium">{s.name}</p><p className="text-xs text-muted">{s.detail}</p></div>
                <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">SIMULATED</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-surface2 p-2"><p className="font-mono text-lg font-semibold">2</p><p className="text-muted">queued</p></div>
            <div className="rounded-lg bg-surface2 p-2"><p className="font-mono text-lg font-semibold">1</p><p className="text-muted">running</p></div>
            <div className="rounded-lg bg-surface2 p-2"><p className="font-mono text-lg font-semibold text-red-400">3</p><p className="text-muted">failed 24h</p></div>
          </div>
        </Card>

        <Card className="xl:col-span-2" title="Recent experiments" actions={<Link href="/research/experiments" className="inline-flex items-center gap-1 text-xs font-medium text-sky-400">All <ArrowRight className="h-3.5 w-3.5" /></Link>} bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-surface2"><tr><th className="th">ID</th><th className="th">Name</th><th className="th">Task</th><th className="th">Best val</th><th className="th">Date</th><th className="th">Status</th></tr></thead>
              <tbody className="divide-y divide-line">
                {experiments.map((e) => (
                  <tr key={e.id}>
                    <td className="td font-mono text-xs">{e.id}</td>
                    <td className="td">{e.name}</td>
                    <td className="td text-muted">{e.task}</td>
                    <td className="td font-mono">{e.bestVal}</td>
                    <td className="td text-muted">{e.date}</td>
                    <td className="td"><span className={`rounded-full px-2 py-0.5 text-xs ${e.status === "Completed" ? "bg-teal/15 text-teal" : "bg-red-500/15 text-red-400"}`}>{e.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Recent model activity (inferences / day)">
          <div className="h-48">
            <ResponsiveContainer>
              <AreaChart data={activity}>
                <defs>
                  <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.teal} stopOpacity={0.4} /><stop offset="1" stopColor={C.teal} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke={C.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" {...axisProps} />
                <YAxis {...axisProps} width={28} />
                <Tooltip {...tooltipProps} />
                <Area type="monotone" dataKey="inferences" stroke={C.teal} fill="url(#ga)" strokeWidth={2} />
                <Area type="monotone" dataKey="failures" stroke={C.red} fill="none" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-[11px] text-muted">
            {logs.slice(0, 3).map((l, i) => <li key={i} className="truncate"><span className={l.level === "ERROR" ? "text-red-400" : l.level === "WARN" ? "text-amber-300" : "text-teal"}>{l.level}</span> {l.msg}</li>)}
          </ul>
        </Card>
      </div>
    </>
  );
}
