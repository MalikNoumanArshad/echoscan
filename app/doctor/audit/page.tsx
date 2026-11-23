"use client";

import { useState } from "react";
import { ShieldCheck, Search } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";
import { useStore, fmtDateTime } from "@/lib/store";

export default function Audit() {
  const { audit } = useStore();
  const [q, setQ] = useState("");
  const rows = audit.filter((a) => [a.actor, a.action, a.target].some((v) => v.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title="Audit log" subtitle="Immutable record of access and actions on patient data (prototype: stored in browser)." />
      <Card bodyClass="p-0">
        <div className="border-b border-line p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-9" placeholder="Filter by actor, action or target" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line bg-surface2"><tr><th className="th">Timestamp</th><th className="th">Actor</th><th className="th">Role</th><th className="th">Action</th><th className="th">Target</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="td font-mono text-xs text-muted">{fmtDateTime(a.date)}</td>
                  <td className="td font-medium">{a.actor}</td>
                  <td className="td capitalize">{a.role === "research" ? "ML researcher" : a.role}</td>
                  <td className="td"><span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-teal" /> {a.action}</span></td>
                  <td className="td font-mono text-xs">{a.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
