export type Role = "user" | "doctor" | "research";

export type ScanStatus = "Uploaded" | "Processing" | "Completed" | "Failed" | "Awaiting Review" | "Reviewed";
export type ModuleStatus = "pending" | "running" | "done" | "failed" | "skipped";
export type View = "4CH" | "2CH";
export type Phase = "ED" | "ES" | "Not specified";

export interface Classification {
  status: ModuleStatus;
  label?: string;
  confidence?: number; // 0..1
  probs?: { label: string; p: number }[];
  modelVersion: string;
}

export interface Segmentation {
  status: ModuleStatus;
  modelVersion: string;
  error?: string;
}

export interface Measurements {
  lvEndoArea: string | null; // demo value or null => "Not available"
  lvVolume: string | null;
  ef: string | null;
}

export interface Scan {
  id: string;
  patientId: string;
  uploadedBy: Role;
  ownerEmail?: string;
  date: string; // ISO
  scanType: string;
  view: View;
  phase: Phase;
  notes?: string;
  status: ScanStatus;
  seed: number; // drives the illustrative image
  imageDataUrl?: string; // real uploaded image (prototype keeps in browser only)
  fileName?: string;
  quality?: "Good" | "Medium" | "Poor";
  classification?: Classification;
  segmentation?: Segmentation;
  measurements?: Measurements;
  analyzedAt?: string;
}

export interface Patient {
  id: string;
  name: string;
  dob: string;
  sex: "Female" | "Male" | "Other";
  phone: string;
  assignedDoctor: string;
  consent: "Granted" | "Pending" | "Withdrawn";
  history: string;
  notes: string;
  createdAt: string;
}

export interface Review {
  id: string;
  scanId: string;
  doctor: string;
  date: string;
  notes: string;
  observations: string;
  action: "Reviewed" | "Further review requested" | "Note added";
}

export interface Notification {
  id: string;
  role: Role;
  title: string;
  body: string;
  date: string;
  read: boolean;
  href?: string;
}

export interface AuditEntry {
  id: string;
  date: string;
  actor: string;
  role: Role;
  action: string;
  target: string;
}

export interface Session {
  name: string;
  email: string;
  role: Role;
}
