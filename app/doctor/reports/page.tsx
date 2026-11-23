"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { labelTone } from "@/components/scan";
import { useStore, fmtDate } from "@/lib/store";

export default function Reports() {
  const { scans, patients } = useStore();
  const rows = scans.filter((s) => s.classification?.status === "done");
  const pname = (id: string) => patients.find((p) => p.id === id)?.name ?? id;
  return (
    <>
      <PageHeader title="Medical reports" subtitle="Report previews are generated from AI outputs plus doctor review notes." />
      <Card bodyClass="p-0">
        {rows.length === 0 ? <EmptyState icon={<FileText className="h-6 w-6" />} title="No reports yet" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line bg-surface2"><tr><th className="th">Report</th><th className="th">Patient</th><th className="th">Scan</th><th className="th">AI class (demo)</th><th className="th">Date</th><th className="th">Status</th><th className="th" /></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-surface2">
                    <td className="td"><span className="flex items-center gap-2 font-medium"><FileText className="h-4 w-4 text-medblue" /> RPT-{s.id.replace("SC-", "")}</span></td>
                    <td className="td">{pname(s.patientId)}<p className="font-mono text-[11px] text-muted">{s.patientId}</p></td>
                    <td className="td">{s.id}</td>
                    <td className={`td font-semibold ${labelTone(s.classification?.label)}`}>{s.classification?.label}</td>
                    <td className="td text-muted">{fmtDate(s.date)}</td>
                    <td className="td"><StatusBadge status={s.status} /></td>
                    <td className="td text-right"><Link href={`/doctor/reports/${s.id}`} className="btn-ghost btn-sm">Preview</Link></td>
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
