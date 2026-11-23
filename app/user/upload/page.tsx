"use client";

import { PageHeader } from "@/components/ui";
import UploadForm from "@/components/UploadForm";
import { DEMO_USER_PATIENT_ID } from "@/lib/mock-data";

export default function UploadPage() {
  return (
    <>
      <PageHeader title="Upload scan" subtitle="Add an echocardiography image for AI-assisted analysis." />
      <UploadForm patientId={DEMO_USER_PATIENT_ID} role="user" processingHref={(id) => `/user/processing/${id}`} />
    </>
  );
}
