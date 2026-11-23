"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, FileSearch } from "lucide-react";
import { Card, EmptyState, PageHeader, StatusBadge, ModuleBadge } from "@/components/ui";
import { ScanThumb } from "@/components/scan";
import { useStore, fmtDate } from "@/lib/store";
import type { ScanStatus } from "@/lib/types";

const STATUSES: ("All" | ScanStatus)[] = ["All", "Uploaded", "Processing", "Completed", "Failed", "Awaiting Review", "Reviewed"];

export default function Scans() {
  const { scans, patients } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("All");
  const [phase, setPhase] = useState("All");
  const pname = (id: string) => patients.find((p) => p.id === id)?.name ?? id;
  const rows = scans.filter(
    (s) =>
      (status === "All" || s.status === status) &&
      (phase === "All" || s.phase === phase) &&
      [s.id, s.patientId, pname(s.patientId)].some((v) => v.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <PageHeader title="Scan management" subtitle="All patient-linked echo scans. Upload new scans from a patient profile." />
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-9" placeholder="Search scan ID, patient name or ID" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input md:w-48" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <select className="input md:w-40" value={phase} onChange={(e) => setPhase(e.target.value)}>{["All", "ED", "ES", "Not specified"].map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<FileSearch className="h-6 w-6" />} title="No scans match" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="border-b border-line bg-surface2">
                <tr><th className="th">Preview</th><th className="th">Scan</th><th className="th">Patient</th><th className="th">Type / View</th><th className="th">Phase</th><th className="th">Uploaded</th><th className="th">Classification</th><th className="th">Segmentation</th><th className="th">Status</th><th className="th" /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-surface2">
                    <td className="td"><ScanThumb scan={s} /></td>
                    <td className="td font-medium">{s.id}</td>
                    <td className="td"><Link href={`/doctor/patients/${s.patientId}`} className="hover:text-medblue">{pname(s.patientId)}</Link><p className="font-mono text-[11px] text-muted">{s.patientId}</p></td>
                    <td className="td">{s.scanType}<p className="text-xs text-muted">{s.view}</p></td>
                    <td className="td">{s.phase}</td>
                    <td className="td text-muted">{fmtDate(s.date)}</td>
                    <td className="td"><ModuleBadge status={s.classification?.status ?? "pending"} /></td>
                    <td className="td"><ModuleBadge status={s.segmentation?.status ?? "pending"} /></td>
                    <td className="td"><StatusBadge status={s.status} /></td>
                    <td className="td text-right"><Link href={s.status === "Processing" ? `/doctor/processing/${s.id}` : `/doctor/viewer/${s.id}`} className="btn-primary btn-sm">Open viewer</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
