"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleDashed, Loader2, XCircle, MinusCircle, ArrowRight, AlertTriangle } from "lucide-react";
import EchoImage from "./EchoImage";
import { Card, EmptyState, StatusBadge } from "./ui";
import { useStore } from "@/lib/store";
import { PIPELINE_STAGES, mockOutcome } from "@/lib/simulate";
import { DEMO_USER_PATIENT_ID } from "@/lib/mock-data";

type St = "pending" | "running" | "done" | "failed" | "skipped";

export default function ProcessingView({ scanId, resultsHref, backHref }: { scanId: string; resultsHref: string; backHref: string }) {
  const { scans, updateScan, notify, toast } = useStore();
  const scan = scans.find((s) => s.id === scanId);
  const [step, setStep] = useState(0);
  const [states, setStates] = useState<St[]>(PIPELINE_STAGES.map(() => "pending"));
  const running = scan?.status === "Processing";

  useEffect(() => {
    if (!scan || scan.status !== "Processing") return;
    const outcome = mockOutcome(scan.seed);
    const final: St[] = PIPELINE_STAGES.map((s) => {
      if (s.key === "classify") return outcome.classification.status === "done" ? "done" : "failed";
      if (s.key === "segment") return outcome.segmentation.status;
      if (s.key === "measure") return outcome.segmentation.status === "done" ? "done" : "skipped";
      return "done";
    });
    let i = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const tick = () => {
      setStep(i);
      setStates((prev) => prev.map((p, k) => (k < i ? final[k] : k === i ? "running" : "pending")));
      if (i >= PIPELINE_STAGES.length) {
        setStates(final);
        const clsOk = outcome.classification.status === "done";
        updateScan(scan.id, {
          status: clsOk ? "Awaiting Review" : "Failed",
          quality: outcome.quality,
          classification: outcome.classification,
          segmentation: outcome.segmentation,
          measurements: outcome.measurements,
          analyzedAt: new Date().toISOString(),
        });
        notify({ role: scan.uploadedBy === "user" ? "user" : "doctor", title: clsOk ? "Analysis complete" : "Analysis failed", body: `Scan ${scan.id} ${clsOk ? "is ready to view" : "could not be analysed"}.`, href: resultsHref });
        if (clsOk && scan.patientId === DEMO_USER_PATIENT_ID && scan.uploadedBy === "user")
          notify({ role: "doctor", title: "New scan awaiting review", body: `${scan.id} (${scan.patientId}) uploaded via user portal.`, href: `/doctor/viewer/${scan.id}` });
        toast(clsOk ? "Analysis complete (simulated)" : "Analysis failed", clsOk ? "success" : "error");
        return;
      }
      i++;
      timers.push(setTimeout(tick, 750));
    };
    timers.push(setTimeout(tick, 300));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan?.id, scan?.status]);

  if (!scan) return <EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Scan not found" action={<Link className="btn-primary" href={backHref}>Go back</Link>} />;

  // Already-finished scans: show final module states
  const shown: St[] = running
    ? states
    : PIPELINE_STAGES.map((s) =>
        s.key === "classify" ? (scan.classification?.status as St) ?? "pending" : s.key === "segment" ? (scan.segmentation?.status as St) ?? "pending" : s.key === "measure" ? (scan.segmentation?.status === "done" ? "done" : "skipped") : scan.status === "Uploaded" ? "pending" : "done",
      );
  const pct = running ? Math.round((step / PIPELINE_STAGES.length) * 100) : 100;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3" title={`Processing ${scan.id}`} actions={<StatusBadge status={scan.status} />}>
        <div className="mb-5">
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>{running ? "Running simulated pipeline…" : "Pipeline finished"}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface2">
            <div className="h-full rounded-full bg-gradient-to-r from-medblue to-teal transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ol className="space-y-1">
          {PIPELINE_STAGES.map((s, i) => {
            const st = shown[i];
            return (
              <li key={s.key} className={`flex items-start gap-3 rounded-xl p-3 ${st === "running" ? "bg-medblue/5" : ""}`}>
                <span className="mt-0.5">
                  {st === "done" && <CheckCircle2 className="h-5 w-5 text-teal" />}
                  {st === "running" && <Loader2 className="h-5 w-5 animate-spin text-medblue" />}
                  {st === "pending" && <CircleDashed className="h-5 w-5 text-muted" />}
                  {st === "failed" && <XCircle className="h-5 w-5 text-red-500" />}
                  {st === "skipped" && <MinusCircle className="h-5 w-5 text-muted" />}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink">
                    {s.label}
                    {(s.key === "classify" || s.key === "segment") && <span className="ml-2 rounded bg-surface2 px-1.5 py-0.5 text-[10px] font-semibold text-muted ring-1 ring-line">independent module</span>}
                  </p>
                  <p className="text-xs text-muted">{s.detail}</p>
                  {s.key === "segment" && st === "failed" && <p className="mt-1 text-xs text-red-500">{scan.segmentation?.error ?? "Segmentation failed"} — classification result is retained.</p>}
                </div>
                <span className="text-[11px] capitalize text-muted">{st}</span>
              </li>
            );
          })}
        </ol>
      </Card>
      <div className="space-y-4 lg:col-span-2">
        <Card title="Uploaded image">
          <div className="overflow-hidden rounded-xl bg-black">
            <EchoImage seed={scan.seed} view={scan.view} phase={scan.phase === "Not specified" ? "ED" : scan.phase} imageUrl={scan.imageDataUrl} />
          </div>
          <p className="mt-2 text-xs text-muted">{scan.fileName ?? "—"} · {scan.view} · {scan.phase}</p>
        </Card>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-700">
          <b>Simulation notice:</b> no AI model is running. Stages and outputs are simulated to demonstrate the workflow.
        </div>
        {!running && (
          <Link href={resultsHref} className="btn-primary w-full py-3">
            View results <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
