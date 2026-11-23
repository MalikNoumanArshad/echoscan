"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, Search, UserX, Pencil } from "lucide-react";
import { Card, EmptyState, PageHeader, Spinner } from "@/components/ui";
import PatientForm, { ConsentBadge } from "@/components/PatientForm";
import { useStore, nextPatientId, age, fmtDate } from "@/lib/store";
import type { Patient } from "@/lib/types";

function Patients() {
  const params = useSearchParams();
  const router = useRouter();
  const { patients, scans, addPatient, updatePatient, toast, log, session } = useStore();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [scope, setScope] = useState<"All" | "Mine">("All");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | undefined>();

  const rows = patients.filter(
    (p) => (scope === "All" || p.assignedDoctor === session?.name) && (p.name.toLowerCase().includes(q.toLowerCase()) || p.id.toLowerCase().includes(q.toLowerCase())),
  );
  const newId = nextPatientId(patients);

  return (
    <>
      <PageHeader
        title="Patient management"
        subtitle={`${patients.length} patients · fictional records`}
        actions={<button className="btn-primary" onClick={() => { setEditing(undefined); setOpen(true); }}><Plus className="h-4 w-4" /> Add patient</button>}
      />
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or patient ID" />
          </div>
          <select className="input sm:w-44" value={scope} onChange={(e) => setScope(e.target.value as "All" | "Mine")}>
            <option value="All">All patients</option>
            <option value="Mine">Assigned to me</option>
          </select>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<UserX className="h-6 w-6" />} title="No patients found" body="Try a different search, or add a new patient." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line bg-surface2">
                <tr><th className="th">Patient</th><th className="th">ID</th><th className="th">Age / Sex</th><th className="th">Assigned doctor</th><th className="th">Scans</th><th className="th">Consent</th><th className="th">Created</th><th className="th" /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.id} className="cursor-pointer hover:bg-surface2" onClick={() => router.push(`/doctor/patients/${p.id}`)}>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-medblue/10 text-xs font-semibold text-medblue">{p.name.split(" ").map((w) => w[0]).join("")}</span>
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="td font-mono text-xs">{p.id}</td>
                    <td className="td">{age(p.dob)} · {p.sex}</td>
                    <td className="td">{p.assignedDoctor}</td>
                    <td className="td">{scans.filter((s) => s.patientId === p.id).length}</td>
                    <td className="td"><ConsentBadge consent={p.consent} /></td>
                    <td className="td text-muted">{fmtDate(p.createdAt)}</td>
                    <td className="td text-right">
                      <button className="btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setEditing(p); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <PatientForm
        open={open}
        onClose={() => setOpen(false)}
        initial={editing}
        idPreview={editing?.id ?? newId}
        onSave={(d) => {
          if (editing) {
            updatePatient(editing.id, d);
            log("Edited patient", editing.id);
            toast("Patient updated");
          } else {
            addPatient({ ...d, id: newId, createdAt: new Date().toISOString() });
            log("Created patient", newId);
            toast(`Patient ${newId} created`);
          }
          setOpen(false);
        }}
      />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Patients />
    </Suspense>
  );
}
