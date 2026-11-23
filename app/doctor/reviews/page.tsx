"use client";

import Link from "next/link";
import { ClipboardCheck, AlertTriangle } from "lucide-react";
import { Card, EmptyState, PageHeader, StatusBadge, ModuleBadge } from "@/components/ui";
import { ScanThumb, labelTone, DoctorReviews } from "@/components/scan";
import { useStore, fmtDate } from "@/lib/store";

export default function ReviewQueue() {
  const { scans, patients, reviews } = useStore();
  const queue = scans.filter((s) => s.status === "Awaiting Review");
  const done = reviews.slice(0, 6);
  const pname = (id: string) => patients.find((p) => p.id === id)?.name ?? id;

  return (
    <>
      <PageHeader title="Review queue" subtitle={`${queue.length} analyses awaiting doctor review`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {queue.length === 0 && <Card><EmptyState icon={<ClipboardCheck className="h-6 w-6" />} title="All caught up" body="No analyses are waiting for review." /></Card>}
          {queue.map((s) => (
            <div key={s.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <ScanThumb scan={s} className="h-24 w-full sm:h-20 sm:w-24" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{pname(s.patientId)}</p>
                  <span className="font-mono text-xs text-muted">{s.patientId}</span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted">{s.id} · {s.view} {s.phase} · {fmtDate(s.date)} · quality {s.quality}</p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs">
                  <span>AI class: <b className={labelTone(s.classification?.label)}>{s.classification?.label}</b> ({Math.round((s.classification?.confidence ?? 0) * 100)}%)</span>
                  <span className="flex items-center gap-1">Segmentation: <ModuleBadge status={s.segmentation?.status ?? "pending"} /></span>
                </div>
                {s.segmentation?.status === "failed" && <p className="mt-1 flex items-center gap-1 text-xs text-amber-600"><AlertTriangle className="h-3.5 w-3.5" /> Segmentation failed — classification still available for review</p>}
              </div>
              <Link href={`/doctor/viewer/${s.id}`} className="btn-primary shrink-0">Review now</Link>
            </div>
          ))}
        </div>
        <Card title="Recently completed reviews">
          <DoctorReviews reviews={done} />
        </Card>
      </div>
    </>
  );
}
