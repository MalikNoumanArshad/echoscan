"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, ScanLine, ClipboardList, CheckCircle2, ArrowRight, Search, Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Card, PageHeader, StatCard, StatusBadge, Disclaimer } from "@/components/ui";
import { ScanThumb, labelTone } from "@/components/scan";
import { useStore, fmtDate, fmtDateTime } from "@/lib/store";

export default function DoctorDashboard() {
  const { session, scans, patients, reviews, audit } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const mine = patients.filter((p) => p.assignedDoctor === session?.name);
  const queue = scans.filter((s) => s.status === "Awaiting Review");
  const pname = (id: string) => patients.find((p) => p.id === id)?.name ?? id;

  const weekly = ["W44", "W45", "W46", "W47"].map((w, i) => ({ week: w, Uploaded: [3, 5, 4, scans.length - 8 > 0 ? scans.length - 8 + 2 : 6][i], Reviewed: [2, 4, 4, reviews.length][i] }));

  return (
    <>
      <PageHeader
        title={`Good morning, ${session?.name}`}
        subtitle="Here's what needs your attention today."
        actions={
          <form onSubmit={(e) => { e.preventDefault(); router.push(`/doctor/patients?q=${encodeURIComponent(q)}`); }} className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quick patient search…" />
          </form>
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Assigned patients" value={mine.length} hint={`${patients.length} in system`} icon={<Users className="h-5 w-5" />} href="/doctor/patients" />
        <StatCard label="Total scans" value={scans.length} icon={<ScanLine className="h-5 w-5" />} tone="navy" href="/doctor/scans" />
        <StatCard label="Pending reviews" value={queue.length} icon={<ClipboardList className="h-5 w-5" />} tone="amber" href="/doctor/reviews" />
        <StatCard label="Completed reviews" value={scans.filter((s) => s.status === "Reviewed").length} icon={<CheckCircle2 className="h-5 w-5" />} tone="teal" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Review queue" actions={<Link href="/doctor/reviews" className="inline-flex items-center gap-1 text-xs font-medium text-medblue">Open queue <ArrowRight className="h-3.5 w-3.5" /></Link>} bodyClass="p-0">
          {queue.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">Queue is empty — all caught up.</p>
          ) : (
            <ul className="divide-y divide-line">
              {queue.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
                  <ScanThumb scan={s} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{pname(s.patientId)} <span className="font-normal text-muted">· {s.patientId}</span></p>
                    <p className="text-xs text-muted">{s.id} · {s.view} {s.phase} · {fmtDate(s.date)} · via {s.uploadedBy === "user" ? "user portal" : "clinic"}</p>
                  </div>
                  <span className={`text-sm font-semibold ${labelTone(s.classification?.label)}`}>{s.classification?.label ?? "—"}</span>
                  <Link href={`/doctor/viewer/${s.id}`} className="btn-primary btn-sm">Review</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={<span className="flex items-center gap-2"><Activity className="h-4 w-4" /> Recent patient activity</span>}>
          <ul className="space-y-3">
            {audit.slice(0, 6).map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-medblue" />
                <div>
                  <p className="text-ink"><b className="font-medium">{a.actor}</b> {a.action.toLowerCase()} <span className="font-mono text-xs">{a.target}</span></p>
                  <p className="text-[11px] text-muted">{fmtDateTime(a.date)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-2" title="Recently uploaded scans" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-surface2"><tr><th className="th">Scan</th><th className="th">Patient</th><th className="th">View</th><th className="th">Date</th><th className="th">Status</th><th className="th" /></tr></thead>
              <tbody className="divide-y divide-line">
                {scans.slice(0, 6).map((s) => (
                  <tr key={s.id} className="hover:bg-surface2">
                    <td className="td font-medium">{s.id}</td>
                    <td className="td"><Link className="hover:text-medblue" href={`/doctor/patients/${s.patientId}`}>{pname(s.patientId)}</Link></td>
                    <td className="td">{s.view} · {s.phase}</td>
                    <td className="td text-muted">{fmtDate(s.date)}</td>
                    <td className="td"><StatusBadge status={s.status} /></td>
                    <td className="td text-right"><Link href={`/doctor/viewer/${s.id}`} className="text-xs font-medium text-medblue">Open viewer</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Scans vs reviews (last 4 weeks)">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} width={24} />
                <Tooltip cursor={{ fill: "#F1F5F9" }} />
                <Bar dataKey="Uploaded" fill="#2878B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Reviewed" fill="#20A48A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Disclaimer className="mt-6" />
    </>
  );
}
