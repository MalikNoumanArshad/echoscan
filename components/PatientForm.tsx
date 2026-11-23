"use client";

import { useEffect, useState } from "react";
import { Modal } from "./ui";
import { DOCTORS } from "@/lib/mock-data";
import type { Patient } from "@/lib/types";

type Draft = Omit<Patient, "id" | "createdAt">;
const empty: Draft = { name: "", dob: "", sex: "Female", phone: "", assignedDoctor: DOCTORS[0], consent: "Pending", history: "", notes: "" };

export default function PatientForm({ open, onClose, onSave, initial, idPreview }: { open: boolean; onClose: () => void; onSave: (d: Draft) => void; initial?: Patient; idPreview: string }) {
  const [f, setF] = useState<Draft>(empty);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (open) {
      setF(initial ? { ...initial } : empty);
      setErr("");
    }
  }, [open, initial]);

  const save = () => {
    if (!f.name.trim()) return setErr("Patient name is required.");
    if (!f.dob) return setErr("Date of birth is required.");
    onSave(f);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={initial ? `Edit patient ${initial.id}` : "Add new patient"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>{initial ? "Save changes" : "Create patient"}</button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 rounded-xl bg-surface2 px-3 py-2 text-xs text-muted">
          Patient ID: <b className="font-mono text-ink">{idPreview}</b> {initial ? "" : "(auto-generated)"}
        </div>
        <div><label className="label">Full name (fictional)</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Date of birth</label><input className="input" type="date" value={f.dob} onChange={(e) => setF({ ...f, dob: e.target.value })} /></div>
        <div>
          <label className="label">Sex</label>
          <select className="input" value={f.sex} onChange={(e) => setF({ ...f, sex: e.target.value as Draft["sex"] })}>
            <option>Female</option><option>Male</option><option>Other</option>
          </select>
        </div>
        <div><label className="label">Phone</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div>
          <label className="label">Assigned doctor</label>
          <select className="input" value={f.assignedDoctor} onChange={(e) => setF({ ...f, assignedDoctor: e.target.value })}>
            {DOCTORS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Consent status</label>
          <select className="input" value={f.consent} onChange={(e) => setF({ ...f, consent: e.target.value as Draft["consent"] })}>
            <option>Granted</option><option>Pending</option><option>Withdrawn</option>
          </select>
        </div>
        <div className="sm:col-span-2"><label className="label">Medical history</label><textarea className="input min-h-[70px]" value={f.history} onChange={(e) => setF({ ...f, history: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Notes</label><textarea className="input min-h-[60px]" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
        {err && <p className="sm:col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">{err}</p>}
      </div>
    </Modal>
  );
}

export function ConsentBadge({ consent }: { consent: Patient["consent"] }) {
  const cls = consent === "Granted" ? "bg-teal/10 text-teal-600" : consent === "Pending" ? "bg-amber-500/10 text-amber-700" : "bg-red-500/10 text-red-600";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{consent}</span>;
}
