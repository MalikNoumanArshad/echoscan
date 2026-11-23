"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Search } from "lucide-react";
import { Card, PageHeader, Spinner } from "@/components/ui";
import { DemoBanner } from "@/components/charts";
import { logs, systemStatus } from "@/lib/research-data";

const LEVEL = { INFO: "text-teal", WARN: "text-amber-300", ERROR: "text-red-400" } as Record<string, string>;

function Logs() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [level, setLevel] = useState("All");
  const [src, setSrc] = useState("All");
  const sources = ["All", ...Array.from(new Set(logs.map((l) => l.src)))];
  const rows = logs.filter((l) => (level === "All" || l.level === level) && (src === "All" || l.src === src) && l.msg.toLowerCase().includes(q.toLowerCase()));
  const failed = logs.filter((l) => l.level === "ERROR");

  return (
    <>
      <PageHeader title="Technical logs" subtitle="Processing, inference and validation events." />
      <DemoBanner text="Log lines are mock events. Identifiers are hashed — no patient-identifiable information appears in technical logs." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {systemStatus.map((s) => (
          <div key={s.name} className="card p-4">
            <div className="flex items-center justify-between"><p className="text-sm font-medium">{s.name}</p><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /></div>
            <p className="mt-1 text-xs text-muted">{s.detail}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Event stream" bodyClass="p-0">
          <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter messages" /></div>
            <select className="input sm:w-32" value={level} onChange={(e) => setLevel(e.target.value)}>{["All", "INFO", "WARN", "ERROR"].map((l) => <option key={l}>{l}</option>)}</select>
            <select className="input sm:w-36" value={src} onChange={(e) => setSrc(e.target.value)}>{sources.map((l) => <option key={l}>{l}</option>)}</select>
          </div>
          <div className="max-h-[520px] overflow-auto bg-black/30 p-3 font-mono text-xs leading-6">
            {rows.length === 0 && <p className="p-4 text-center text-muted">No matching events</p>}
            {rows.map((l, i) => (
              <div key={i} className="whitespace-pre-wrap break-all">
                <span className="text-muted">{l.t}</span> <span className={`font-semibold ${LEVEL[l.level]}`}>{l.level.padEnd(5)}</span> <span className="text-sky-300">[{l.src}]</span> <span className="text-slate-200">{l.msg}</span>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card title={`Failed jobs & validation errors (${failed.length})`}>
            <ul className="space-y-3">
              {failed.map((l, i) => (
                <li key={i} className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs">
                  <p className="font-semibold text-red-300">[{l.src}] {l.t}</p>
                  <p className="mt-1 text-slate-300">{l.msg}</p>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={<span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal" /> Log privacy policy</span>}>
            <ul className="space-y-1.5 text-xs text-muted">
              <li>• Scan references are salted hashes, never patient IDs or names.</li>
              <li>• Image pixels are never written to logs.</li>
              <li>• Clinical access events go to the separate audit log.</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Logs />
    </Suspense>
  );
}
