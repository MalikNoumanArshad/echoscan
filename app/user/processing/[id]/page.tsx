"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/ui";
import ProcessingView from "@/components/ProcessingView";

export default function Processing() {
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <PageHeader title="Analysing your scan" subtitle="Each step of the pipeline is shown below. Classification and segmentation run independently." />
      <ProcessingView scanId={id} resultsHref={`/user/results/${id}`} backHref="/user/history" />
    </>
  );
}
