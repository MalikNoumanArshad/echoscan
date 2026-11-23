"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, UploadCloud, FileSearch } from "lucide-react";
import { Card, EmptyState, PageHeader, StatusBadge, Spinner } from "@/components/ui";
import { ScanThumb } from "@/components/scan";
import { fmtDate } from "@/lib/store";
import { useMyScans } from "@/lib/hooks";
import type { ScanStatus } from "@/lib/types";

const STATUSES: ("All" | ScanStatus)[] = ["All", "Processing", "Completed", "Awaiting Review", "Reviewed", "Failed"];

function History() {
  const params = useSearchParams();
  const mine = useMyScans();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("All");
  const [view, setView] = useState("All");

  const rows = mine.filter(
    (s) =>
      (status === "All" || s.status === status) &&
      (view === "All" || s.view === view) &&
      (s.id.toLowerCase().includes(q.toLowerCase()) || (s.notes ?? "").toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <PageHeader title="My scan history" subtitle={`${mine.length} scans uploaded`} actions={<Link href="/user/upload" className="btn-teal"><UploadCloud className="h-4 w-4" /> Upload scan</Link>} />
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-9" placeholder="Search by scan ID or notes" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input md:w-48" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="input md:w-36" value={view} onChange={(e) => setView(e.target.value)}>
            {["All", "4CH", "2CH"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<FileSearch className="h-6 w-6" />} title="No scans match your filters" body="Try clearing the search or filters." />
        ) : (
          <>
            {/* table on md+ */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead className="border-b border-line bg-surface2">
                  <tr>
                    <th className="th">Scan</th><th className="th">Upload date</th><th className="th">Type</th><th className="th">View / Phase</th><th className="th">Status</th><th className="th text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((s) => (
                    <tr key={s.id} className="hover:bg-surface2">
                      <td className="td"><div className="flex items-center gap-3"><ScanThumb scan={s} /><span className="font-medium">{s.id}</span></div></td>
                      <td className="td text-muted">{fmtDate(s.date)}</td>
                      <td className="td">{s.scanType}</td>
                      <td className="td">{s.view} · {s.phase}</td>
                      <td className="td"><StatusBadge status={s.status} /></td>
                      <td className="td text-right">
                        <Link href={s.status === "Processing" ? `/user/processing/${s.id}` : `/user/results/${s.id}`} className="btn-ghost btn-sm">View result</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* cards on mobile */}
            <ul className="divide-y divide-line md:hidden">
              {rows.map((s) => (
                <li key={s.id}>
                  <Link href={s.status === "Processing" ? `/user/processing/${s.id}` : `/user/results/${s.id}`} className="flex items-center gap-3 p-4">
                    <ScanThumb scan={s} className="h-14 w-16" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.id}</p>
                      <p className="text-xs text-muted">{fmtDate(s.date)} · {s.view} · {s.phase}</p>
                      <div className="mt-1"><StatusBadge status={s.status} /></div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <History />
    </Suspense>
  );
}
