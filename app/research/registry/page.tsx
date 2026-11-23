"use client";

import { useState } from "react";
import { Boxes } from "lucide-react";
import { Card, ConfirmDialog, PageHeader } from "@/components/ui";
import { DemoBanner } from "@/components/charts";
import { models as seed } from "@/lib/research-data";
import { useStore } from "@/lib/store";

const tone: Record<string, string> = {
  Active: "bg-teal/15 text-teal",
  Staging: "bg-sky-400/15 text-sky-300",
  Archived: "bg-white/5 text-muted",
  Planned: "bg-amber-400/10 text-amber-300",
};

export default function Registry() {
  const { toast, log } = useStore();
  const [models, setModels] = useState(seed);
  const [pending, setPending] = useState<null | { idx: number; to: string }>(null);
  const [task, setTask] = useState("All");

  const apply = () => {
    if (!pending) return;
    const m = models[pending.idx];
    setModels((ms) =>
      ms.map((x, i) => {
        if (i === pending.idx) return { ...x, status: pending.to };
        if (pending.to === "Active" && x.name === m.name && x.status === "Active") return { ...x, status: "Archived" };
        return x;
      }),
    );
    log(`Model ${pending.to === "Active" ? "promoted" : "archived"}`, `${m.name} ${m.version}`);
    toast(`${m.name} ${m.version} → ${pending.to}`);
    setPending(null);
  };

  return (
    <>
      <PageHeader title="Model registry" subtitle="Versioned models with their input configuration and output labels." actions={
        <select className="input w-auto" value={task} onChange={(e) => setTask(e.target.value)}><option>All</option><option>Classification</option><option>Segmentation</option></select>
      } />
      <DemoBanner text="Registry entries are mock records; promotion changes are local to this session." />
      <Card bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="border-b border-line bg-surface2"><tr><th className="th">Model</th><th className="th">Version</th><th className="th">Task</th><th className="th">Input configuration</th><th className="th">Output labels</th><th className="th">Dataset</th><th className="th">Status</th><th className="th">Created</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-line">
              {models.map((m, i) => (task === "All" || m.task === task) && (
                <tr key={m.name + m.version}>
                  <td className="td"><span className="flex items-center gap-2 font-medium"><Boxes className="h-4 w-4 text-sky-400" /> {m.name}</span></td>
                  <td className="td font-mono text-xs">{m.version}</td>
                  <td className="td">{m.task}</td>
                  <td className="td text-xs text-muted">{m.input}</td>
                  <td className="td text-xs">{m.labels}</td>
                  <td className="td text-xs">{m.dataset}</td>
                  <td className="td"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone[m.status]}`}>{m.status}</span></td>
                  <td className="td text-muted">{m.created}</td>
                  <td className="td text-right">
                    {m.status === "Staging" && <button className="btn-teal btn-sm" onClick={() => setPending({ idx: i, to: "Active" })}>Promote</button>}
                    {m.status === "Active" && <button className="btn-ghost btn-sm" onClick={() => setPending({ idx: i, to: "Archived" })}>Archive</button>}
                    {m.status === "Archived" && <button className="btn-ghost btn-sm" onClick={() => setPending({ idx: i, to: "Staging" })}>Restore</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <ConfirmDialog
        open={!!pending}
        title={`Change model status to ${pending?.to}?`}
        message={pending?.to === "Active" ? "Promoting will route new inference jobs to this version and archive the currently active version of the same model." : "This version will stop receiving inference jobs."}
        confirmLabel="Confirm"
        danger={pending?.to === "Archived"}
        onCancel={() => setPending(null)}
        onConfirm={apply}
      />
    </>
  );
}
