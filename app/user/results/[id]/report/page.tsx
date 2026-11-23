"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import ReportView from "@/components/ReportView";
import { EmptyState } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useMyScans } from "@/lib/hooks";

export default function UserReport() {
  const { id } = useParams<{ id: string }>();
  const { reviews, patients } = useStore();
  const scan = useMyScans().find((s) => s.id === id);
  if (!scan) return <EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Report not found" />;
  return (
    <>
      <Link href={`/user/results/${id}`} className="no-print mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to result
      </Link>
      <ReportView scan={scan} patient={patients.find((p) => p.id === scan.patientId)} reviews={reviews.filter((r) => r.scanId === scan.id)} />
    </>
  );
}
