"use client";

import { useStore } from "./store";
import { DEMO_USER_PATIENT_ID } from "./mock-data";

/** Scans belonging to the signed-in normal user (patient-level permission). */
export function useMyScans() {
  const { scans } = useStore();
  return scans.filter((s) => s.uploadedBy === "user" && s.patientId === DEMO_USER_PATIENT_ID);
}
