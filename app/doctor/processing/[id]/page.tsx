"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/ui";
import ProcessingView from "@/components/ProcessingView";

export default function Processing() {
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <PageHeader title="Processing scan" subtitle="Simulated pipeline — module statuses are reported independently." />
      <ProcessingView scanId={id} resultsHref={`/doctor/viewer/${id}`} backHref="/doctor/scans" />
    </>
  );
}
