"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, AlertTriangle, CheckCircle2, MessageSquarePlus, Flag, Stethoscope, Bot, User, ShieldAlert, Lock } from "lucide-react";
import ImageViewport from "@/components/ImageViewport";
import type { EchoMode } from "@/components/EchoImage";
import { ConfirmDialog, EmptyState, InfoRow, StatusBadge, Tabs, Disclaimer } from "@/components/ui";
import { AiClassificationCard, DoctorReviews, MeasurementsCard, SegmentationStatusCard, ScanThumb } from "@/components/scan";
import { ConsentBadge } from "@/components/PatientForm";
import { useStore, fmtDateTime, age } from "@/lib/store";

const MODES = ["Original", "Overlay", "Mask"] as const;
const SIDE = ["AI analysis", "Measurements", "Review"] as const;

export default function Viewer() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { scans, patients, reviews, session, addReview, updateScan, notify, toast, log } = useStore();
  const scan = scans.find((s) => s.id === id);
  const patient = patients.find((p) => p.id === scan?.patientId);
  const [mode, setMode] = useState<(typeof MODES)[number]>("Overlay");
  const [layers, setLayers] = useState({ endo: true, myo: true, la: false });
  const [opacity, setOpacity] = useState(0.45);
  const [side, setSide] = useState<(typeof SIDE)[number]>("AI analysis");
  const [obs, setObs] = useState("");
  const [notes, setNotes] = useState("");
  const [confirm, setConfirm] = useState<null | "reviewed" | "further">(null);

  useEffect(() => {
    if (scan) log("Opened image viewer", scan.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan?.id]);

  if (!scan) return <EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Scan not found" action={<Link className="btn-primary" href="/doctor/scans">All scans</Link>} />;

  const segOk = scan.segmentation?.status === "done";
  const echoMode: EchoMode = !segOk ? "original" : mode === "Original" ? "original" : mode === "Overlay" ? "overlay" : "mask";
  const scanReviews = reviews.filter((r) => r.scanId === scan.id);
  const others = scans.filter((s) => s.patientId === scan.patientId);
  const ph = scan.phase === "Not specified" ? "ED" : scan.phase;
  const canReview = scan.classification?.status === "done";

  const submit = (action: "Reviewed" | "Further review requested" | "Note added") => {
    if (action === "Note added" && !notes.trim() && !obs.trim()) return toast("Write a note or observation first", "error");
    addReview({ id: "RV-" + Date.now().toString().slice(-6), scanId: scan.id, doctor: session?.name ?? "Doctor", date: new Date().toISOString(), notes: notes.trim(), observations: obs.trim(), action });
    if (action === "Reviewed") {
      updateScan(scan.id, { status: "Reviewed" });
      if (scan.uploadedBy === "user") notify({ role: "user", title: "Doctor reviewed your scan", body: `${session?.name} reviewed ${scan.id}.`, href: `/user/results/${scan.id}` });
    }
    if (action === "Further review requested") updateScan(scan.id, { status: "Awaiting Review" });
    log(action === "Reviewed" ? "Marked reviewed" : action === "Note added" ? "Added review note" : "Requested further review", scan.id);
    toast(action === "Reviewed" ? "Analysis marked as reviewed" : action === "Note added" ? "Review note saved" : "Further review requested");
    setNotes("");
    setObs("");
    setConfirm(null);
  };

  return (
    <div className="theme-dark -m-4 min-h-[calc(100vh-4rem)] bg-imaging p-3 text-ink md:-m-6 md:p-4">
      {/* header bar */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button onClick={() => router.back()} className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-white" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{scan.id} · {scan.view} · {scan.phase}</p>
          <p className="text-xs text-muted">{patient?.name} ({scan.patientId})</p>
        </div>
        <StatusBadge status={scan.status} />
        <div className="ml-auto flex gap-2">
          <Link href={`/doctor/reports/${scan.id}`} className="btn btn-sm border border-white/15 text-slate-200 hover:bg-white/10"><FileText className="h-4 w-4" /> Report</Link>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[260px_1fr_340px]">
        {/* LEFT: patient & scan info */}
        <aside className="order-2 space-y-3 lg:order-1">
          <div className="card p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><User className="h-3.5 w-3.5" /> Patient</p>
            {patient ? (
              <div className="divide-y divide-line">
                <InfoRow label="Name" value={patient.name} />
                <InfoRow label="ID" value={<span className="font-mono text-xs">{patient.id}</span>} />
                <InfoRow label="Age / Sex" value={`${age(patient.dob)} · ${patient.sex}`} />
                <InfoRow label="Consent" value={<ConsentBadge consent={patient.consent} />} />
                <InfoRow label="Doctor" value={patient.assignedDoctor} />
              </div>
            ) : <p className="text-sm text-muted">Unknown patient</p>}
            {patient && <Link href={`/doctor/patients/${patient.id}`} className="mt-2 block text-xs font-medium text-sky-400">Open patient profile →</Link>}
          </div>
          <div className="card p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Image information</p>
            <div className="divide-y divide-line">
              <InfoRow label="Scan type" value={scan.scanType} />
              <InfoRow label="View" value={scan.view === "4CH" ? "Apical 4CH" : "Apical 2CH"} />
              <InfoRow label="Phase" value={scan.phase === "ED" ? "End-diastole (ED)" : scan.phase === "ES" ? "End-systole (ES)" : "Not specified"} />
              <InfoRow label="Quality" value={scan.quality ?? "—"} />
              <InfoRow label="Source" value={scan.imageDataUrl ? "Uploaded image" : "Illustrative sample"} />
              <InfoRow label="Uploaded" value={fmtDateTime(scan.date)} />
            </div>
          </div>
          {others.length > 1 && (
            <div className="card p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Other scans</p>
              <div className="grid grid-cols-3 gap-2">
                {others.map((s) => (
                  <Link key={s.id} href={`/doctor/viewer/${s.id}`} className={`rounded-lg p-0.5 ${s.id === scan.id ? "ring-2 ring-teal" : "opacity-70 hover:opacity-100"}`}>
                    <ScanThumb scan={s} className="aspect-[400/340] w-full" />
                    <p className="mt-0.5 text-center text-[9px] text-muted">{s.id}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* CENTER: viewer */}
        <section className="order-1 flex flex-col overflow-hidden rounded-2xl border border-line lg:order-2">
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#0d1722] px-3 py-2">
            <Tabs tabs={MODES} value={mode} onChange={setMode} />
            {segOk ? (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                {[["endo", "LV endo", "bg-teal"], ["myo", "LV myo", "bg-medblue"], ["la", "LA", "bg-amber-500"]].map(([k, l, c]) => (
                  <label key={k} className="flex cursor-pointer items-center gap-1.5">
                    <input type="checkbox" className="accent-teal" checked={layers[k as keyof typeof layers]} onChange={(e) => setLayers({ ...layers, [k]: e.target.checked })} />
                    <span className={`h-2.5 w-2.5 rounded-sm ${c}`} /> {l}
                  </label>
                ))}
                {mode === "Overlay" && (
                  <label className="flex items-center gap-1.5">Opacity <input type="range" min={0.1} max={0.9} step={0.05} value={opacity} onChange={(e) => setOpacity(+e.target.value)} className="w-20 accent-teal" /></label>
                )}
              </div>
            ) : (
              <span className="text-xs text-amber-300">Segmentation unavailable — overlay & mask disabled</span>
            )}
          </div>
          <div className="flex-1">
            <ImageViewport seed={scan.seed} view={scan.view} phase={ph} imageUrl={scan.imageDataUrl} mode={echoMode} layers={layers} opacity={opacity} />
          </div>
          <p className="border-t border-white/10 bg-[#0d1722] px-3 py-1.5 text-[10px] text-amber-300/80">
            {scan.imageDataUrl ? "Uploaded image shown as-is. Overlays are simulated, not model outputs." : "Illustrative sample visual — not a real patient image. Masks are demo outputs."}
          </p>
        </section>

        {/* RIGHT: analysis + review */}
        <aside className="order-3 space-y-3">
          <Tabs tabs={SIDE} value={side} onChange={setSide} />
          {side === "AI analysis" && (
            <>
              <AiClassificationCard scan={scan} detailed />
              <SegmentationStatusCard scan={scan} />
            </>
          )}
          {side === "Measurements" && <MeasurementsCard scan={scan} />}
          {side === "Review" && (
            <>
              <div className="card p-4">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Stethoscope className="h-4 w-4 text-indigo-400" /> Doctor review</p>
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-white/5 p-2 text-[11px] text-muted">
                  <Bot className="h-3.5 w-3.5" /> AI outputs are read-only. Notes below are stored separately as doctor-authored content.
                </div>
                {patient?.consent === "Withdrawn" ? (
                  <p className="flex gap-2 text-sm text-amber-300"><ShieldAlert className="h-4 w-4" /> Consent withdrawn — review actions disabled.</p>
                ) : !canReview ? (
                  <p className="flex gap-2 text-sm text-muted"><Lock className="h-4 w-4" /> No completed AI result to review yet.</p>
                ) : (
                  <div className="space-y-3">
                    <div><label className="label">Observations</label><textarea className="input min-h-[64px]" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="e.g. Adequate 4CH view, contour follows endocardium" /></div>
                    <div><label className="label">Review notes</label><textarea className="input min-h-[64px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Clinical interpretation / next steps" /></div>
                    <div className="grid grid-cols-1 gap-2">
                      <button className="btn-ghost btn-sm" onClick={() => submit("Note added")}><MessageSquarePlus className="h-4 w-4" /> Save note</button>
                      <button className="btn-ghost btn-sm" onClick={() => setConfirm("further")}><Flag className="h-4 w-4" /> Request further review</button>
                      <button className="btn-teal btn-sm" onClick={() => setConfirm("reviewed")} disabled={scan.status === "Reviewed"}><CheckCircle2 className="h-4 w-4" /> {scan.status === "Reviewed" ? "Already reviewed" : "Mark as reviewed"}</button>
                    </div>
                  </div>
                )}
              </div>
              <div className="card p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Review history</p>
                <DoctorReviews reviews={scanReviews} />
              </div>
            </>
          )}
          <Disclaimer compact />
        </aside>
      </div>

      <ConfirmDialog
        open={confirm === "reviewed"}
        title="Mark analysis as reviewed?"
        message="This records your sign-off in the review history and audit log. The AI output itself is not modified."
        confirmLabel="Mark reviewed"
        onCancel={() => setConfirm(null)}
        onConfirm={() => submit("Reviewed")}
      />
      <ConfirmDialog
        open={confirm === "further"}
        title="Request further review?"
        message="The scan will remain in the review queue and be flagged for a second opinion."
        confirmLabel="Request review"
        onCancel={() => setConfirm(null)}
        onConfirm={() => submit("Further review requested")}
      />
    </div>
  );
}
