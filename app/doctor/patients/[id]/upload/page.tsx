"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui";
import UploadForm from "@/components/UploadForm";
import { useStore } from "@/lib/store";

export default function DoctorUpload() {
  const { id } = useParams<{ id: string }>();
  const { patients } = useStore();
  const p = patients.find((x) => x.id === id);
  return (
    <>
      <Link href={`/doctor/patients/${id}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> {p?.name ?? id}</Link>
      <PageHeader title="Upload scan" subtitle={`Patient-linked upload for ${p?.name ?? id} (${id})`} />
      <UploadForm patientId={id} role="doctor" processingHref={(sid) => `/doctor/processing/${sid}`} />
    </>
  );
}
