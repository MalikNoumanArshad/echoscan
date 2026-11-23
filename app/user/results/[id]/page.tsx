"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, FileText, AlertTriangle, Stethoscope, Clock, Info, Lightbulb } from "lucide-react";
import EchoImage from "@/components/EchoImage";
import { Card, DemoTag, Disclaimer, EmptyState, InfoRow, PageHeader, StatusBadge, Tabs, ModuleBadge } from "@/components/ui";
import { ConfidenceBar, DoctorReviews, labelTone } from "@/components/scan";
import { useStore, fmtDateTime } from "@/lib/store";
import { ACTIVE_TASK } from "@/lib/mock-data";
import { useMyScans } from "@/lib/hooks";

export default function UserResult() {
  const { id } = useParams<{ id: string }>();
  const { reviews } = useStore();
  const scan = useMyScans().find((s) => s.id === id);
  const [view, setView] = useState<"Original" | "With outline">("Original");

  if (!scan)
    return <EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Result not found" body="This scan does not exist or you don't have access to it." action={<Link href="/user/history" className="btn-primary">My scans</Link>} />;

  const c = scan.classification;
  const segOk = scan.segmentation?.status === "done";
  const rv = reviews.filter((r) => r.scanId === scan.id);
  const ph = scan.phase === "Not specified" ? "ED" : scan.phase;
  const reviewStatus = scan.status === "Reviewed" ? "Reviewed by a doctor" : scan.status === "Awaiting Review" ? "Waiting for a doctor to review" : "Not applicable";

  return (
    <>
      <Link href="/user/history" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> My scans
      </Link>
      <PageHeader
        title={`Result for ${scan.id}`}
        subtitle={<span className="flex flex-wrap items-center gap-2">Analysed {scan.analyzedAt ? fmtDateTime(scan.analyzedAt) : "—"} <StatusBadge status={scan.status} /></span>}
        actions={
          c?.status === "done" && (
            <Link href={`/user/results/${scan.id}/report`} className="btn-primary">
              <FileText className="h-4 w-4" /> Report preview
            </Link>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Card
            title="Your image"
            actions={segOk ? <Tabs tabs={["Original", "With outline"] as const} value={view} onChange={setView} /> : undefined}
            bodyClass="p-3"
          >
            <div className="overflow-hidden rounded-xl bg-black">
              <EchoImage seed={scan.seed} view={scan.view} phase={ph} imageUrl={scan.imageDataUrl} mode={view === "Original" || !segOk ? "original" : "overlay"} />
            </div>
            {segOk && view === "With outline" && (
              <p className="mt-2 flex items-center gap-2 px-1 text-xs text-muted">
                <span className="h-2.5 w-2.5 rounded-sm bg-teal" /> Inside of the main pumping chamber (left ventricle)
                <span className="ml-2 h-2.5 w-2.5 rounded-sm bg-medblue" /> Heart muscle wall
              </p>
            )}
            {!segOk && <p className="mt-2 px-1 text-xs text-muted">The outline (segmentation) preview isn&apos;t available for this scan.</p>}
          </Card>
          <Card title="Scan details">
            <div className="grid gap-x-8 sm:grid-cols-2">
              <InfoRow label="Scan ID" value={scan.id} />
              <InfoRow label="Scan type" value={scan.scanType} />
              <InfoRow label="View" value={scan.view === "4CH" ? "Apical 4-chamber" : "Apical 2-chamber"} />
              <InfoRow label="Phase" value={scan.phase} />
              <InfoRow label="Uploaded" value={fmtDateTime(scan.date)} />
              <InfoRow label="Image quality" value={scan.quality ?? "—"} />
            </div>
            {scan.notes && <p className="mt-3 rounded-lg bg-surface2 p-3 text-sm text-ink">“{scan.notes}”</p>}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <Card title="AI summary" actions={<DemoTag>Demo output</DemoTag>}>
            {c?.status === "done" ? (
              <>
                <p className="text-xs text-muted">The computer model grouped this image as</p>
                <p className={`text-3xl font-semibold ${labelTone(c.label)}`}>{c.label}</p>
                <div className="mt-4 flex justify-between text-xs">
                  <span className="text-muted">How sure the model is</span>
                  <span className="font-semibold">{Math.round((c.confidence ?? 0) * 100)}%</span>
                </div>
                <div className="mt-1">
                  <ConfidenceBar value={c.confidence ?? 0} label={c.label} />
                </div>
                <div className="mt-4 flex gap-2 rounded-xl bg-medblue/5 p-3 text-sm text-ink">
                  <Lightbulb className="h-4 w-4 shrink-0 text-medblue" />
                  <p>{ACTIVE_TASK.userExplanations[c.label ?? ""] ?? "The model produced a result."}</p>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Analysis</span>
                  <ModuleBadge status={c?.status ?? "pending"} />
                </div>
                <p className="text-sm text-muted">We couldn&apos;t analyse this image. This often happens when the image is blurry, cropped, or not an apical echo view. Try uploading a clearer image.</p>
                <Link href="/user/upload" className="btn-primary mt-2 w-full">Upload again</Link>
              </div>
            )}
          </Card>

          <Card title={<span className="flex items-center gap-2"><Stethoscope className="h-4 w-4 text-indigo-500" /> Doctor review</span>}>
            <p className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
              {scan.status === "Reviewed" ? <Stethoscope className="h-4 w-4 text-indigo-500" /> : <Clock className="h-4 w-4 text-amber-500" />} {reviewStatus}
            </p>
            <DoctorReviews reviews={rv} />
          </Card>

          <div className="flex gap-2 rounded-xl border border-line bg-surface p-3 text-xs text-muted">
            <Info className="h-4 w-4 shrink-0" /> This is not a diagnosis. Please discuss any concerns with your doctor.
          </div>
        </div>
      </div>
      <Disclaimer className="mt-6" />
    </>
  );
}
