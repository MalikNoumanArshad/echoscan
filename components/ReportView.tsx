"use client";

import React from "react";
import { Download, Printer } from "lucide-react";
import EchoImage from "./EchoImage";
import { Logo, Disclaimer } from "./ui";
import { DoctorReviews, labelTone } from "./scan";
import type { Patient, Review, Scan } from "@/lib/types";
import { fmtDateTime, useStore } from "@/lib/store";
import { ACTIVE_TASK } from "@/lib/mock-data";

export default function ReportView({ scan, patient, reviews }: { scan: Scan; patient?: Patient; reviews: Review[] }) {
  const { toast, log } = useStore();
  const c = scan.classification;
  const m = scan.measurements;
  const ph = scan.phase === "Not specified" ? "ED" : scan.phase;
  const reportId = "RPT-" + scan.id.replace("SC-", "");

  const download = () => {
    log("Generated report PDF", reportId);
    toast("Opening print dialog — choose “Save as PDF” (prototype)", "info");
    setTimeout(() => window.print(), 400);
  };

  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="flex justify-between gap-3 border-b border-slate-100 py-1.5 text-sm">
      <span className="text-slate-500">{k}</span>
      <span className="text-right font-medium text-slate-800">{v}</span>
    </div>
  );

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={download}>
          <Download className="h-4 w-4" /> Download PDF
        </button>
        <button className="btn-ghost" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print
        </button>
        <span className="self-center text-xs text-muted">Prototype: PDF generated via the browser print dialog.</span>
      </div>

      <article className="print-area mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-card md:p-10">
        <header className="flex flex-col justify-between gap-4 border-b-2 border-[#14263B] pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="[&_*]:!text-[#14263B]"><Logo size={34} /></span>
            <p className="mt-1 text-xs text-slate-500">Intelligent Imaging. Clearer Insights.</p>
          </div>
          <div className="text-left text-xs text-slate-500 sm:text-right">
            <p className="text-base font-semibold text-[#14263B]">AI-Assisted Echocardiography Report</p>
            <p>Report ID: {reportId}</p>
            <p>Generated: {fmtDateTime(new Date().toISOString())}</p>
          </div>
        </header>

        <p className="mt-3 inline-block rounded bg-amber-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-800">Experimental — demo output, not a diagnostic report</p>

        <section className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#2878B8]">Patient</h3>
            <Row k="Patient ID" v={scan.patientId} />
            {patient && <Row k="Sex / DOB" v={`${patient.sex} · ${patient.dob}`} />}
            {patient && <Row k="Assigned doctor" v={patient.assignedDoctor} />}
            {patient && <Row k="Consent" v={patient.consent} />}
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#2878B8]">Scan</h3>
            <Row k="Scan ID" v={scan.id} />
            <Row k="Type / View" v={`${scan.scanType} · ${scan.view}`} />
            <Row k="Phase" v={scan.phase} />
            <Row k="Acquired / uploaded" v={fmtDateTime(scan.date)} />
            <Row k="Image quality" v={scan.quality ?? "—"} />
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <figure>
            <div className="overflow-hidden rounded-xl bg-black">
              <EchoImage seed={scan.seed} view={scan.view} phase={ph} imageUrl={scan.imageDataUrl} />
            </div>
            <figcaption className="mt-1 text-center text-xs text-slate-500">Original image</figcaption>
          </figure>
          <figure>
            <div className="overflow-hidden rounded-xl bg-black">
              {scan.segmentation?.status === "done" ? (
                <EchoImage seed={scan.seed} view={scan.view} phase={ph} imageUrl={scan.imageDataUrl} mode="overlay" layers={{ endo: true, myo: true, la: true }} />
              ) : (
                <div className="flex aspect-[400/340] items-center justify-center text-sm text-slate-400">Segmentation not available</div>
              )}
            </div>
            <figcaption className="mt-1 text-center text-xs text-slate-500">LV segmentation (AI, demo)</figcaption>
          </figure>
        </section>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#2878B8]">AI classification output</h3>
            {c?.status === "done" ? (
              <>
                <p className="text-xs text-slate-500">Task: {ACTIVE_TASK.name}</p>
                <p className={`mt-1 text-xl font-semibold ${labelTone(c.label)}`}>{c.label}</p>
                <Row k="Confidence score" v={`${Math.round((c.confidence ?? 0) * 100)}%`} />
                <Row k="Model version" v={c.modelVersion} />
                <Row k="Segmentation model" v={scan.segmentation?.modelVersion ?? "—"} />
              </>
            ) : (
              <p className="text-sm text-slate-500">Classification not available ({c?.status ?? "not run"}).</p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#2878B8]">Available measurements</h3>
            <Row k="LV endocardial area" v={m?.lvEndoArea ? `${m.lvEndoArea} (demo)` : "Not available"} />
            <Row k="LV volume" v={m?.lvVolume ?? "Not available"} />
            <Row k="Ejection fraction" v={m?.ef ?? "Not available"} />
          </div>
        </section>

        <section className="mt-6">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">Doctor review (human-authored)</h3>
          <DoctorReviews reviews={reviews} />
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-4">
          <Disclaimer compact />
          <p className="mt-3 text-[10px] text-slate-400">AI outputs and doctor-authored notes are recorded separately. Fictional data generated for demonstration.</p>
        </footer>
      </article>
    </div>
  );
}
