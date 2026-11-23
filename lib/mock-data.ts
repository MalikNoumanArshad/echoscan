import type { AuditEntry, Notification, Patient, Review, Scan } from "./types";

export const DISCLAIMER =
  "EchoScan provides experimental AI-assisted medical image analysis for educational and research purposes. It is not a clinically validated diagnostic tool and must not replace professional medical judgment.";

/** Active task configuration — labels are config, not hard-coded into the UI. */
export const ACTIVE_TASK = {
  id: "camus-4ch-lvfunc",
  name: "LV Function Screening (CAMUS 4CH)",
  modality: "Echocardiography (2D ultrasound)",
  labels: ["Normal", "Borderline", "Abnormal"],
  classifierVersion: "echo-cls-resnet18 v0.3.1",
  segmenterVersion: "lv-seg-unet v0.5.0",
  userExplanations: {
    Normal:
      "The model's pattern-matching found features that resemble images labelled 'normal' in its training data.",
    Borderline:
      "The model found features between the 'normal' and 'abnormal' groups. A doctor's review is important here.",
    Abnormal:
      "The model found features that resemble images labelled 'abnormal' in its training data. This is not a diagnosis — please wait for a doctor's review.",
  } as Record<string, string>,
};

export const DOCTORS = ["Dr. Javeria", "Dr. Imran Qureshi", "Dr. Sana Malik"];

export const DEMO_ACCOUNTS = {
  user: { name: "Javeria", email: "javeria@demo.echoscan", role: "user" as const },
  doctor: { name: "Dr. Javeria", email: "dr.javeria@demo.echoscan", role: "doctor" as const },
  research: { name: "Javeria", email: "javeria.research@demo.echoscan", role: "research" as const },
};

// The demo user is linked to this (fictional) patient record.
export const DEMO_USER_PATIENT_ID = "ESP-24017";

const d = (daysAgo: number, h = 10) => {
  const t = new Date("2026-11-23T00:00:00Z");
  t.setUTCDate(t.getUTCDate() - daysAgo);
  t.setUTCHours(h, (daysAgo * 7) % 60);
  return t.toISOString();
};

export const seedPatients: Patient[] = [
  { id: "ESP-24017", name: "Javeria", dob: "1988-04-12", sex: "Male", phone: "+92 300 1234111", assignedDoctor: "Dr. Javeria", consent: "Granted", history: "No known cardiac history. Occasional palpitations reported.", notes: "Self-registered via user portal.", createdAt: d(60) },
  { id: "ESP-24018", name: "Ayesha Siddiqui", dob: "1962-09-30", sex: "Female", phone: "+92 300 1234222", assignedDoctor: "Dr. Javeria", consent: "Granted", history: "Hypertension (managed). Type 2 diabetes.", notes: "Follow-up echo every 6 months.", createdAt: d(120) },
  { id: "ESP-24019", name: "Muhammad Usman", dob: "1955-01-18", sex: "Male", phone: "+92 300 1234333", assignedDoctor: "Dr. Javeria", consent: "Granted", history: "Prior MI (2019). On beta blockers.", notes: "Compare with previous studies.", createdAt: d(200) },
  { id: "ESP-24020", name: "Fatima Noor", dob: "1979-07-05", sex: "Female", phone: "+92 300 1234444", assignedDoctor: "Dr. Imran Qureshi", consent: "Pending", history: "Shortness of breath on exertion.", notes: "Consent form awaiting signature.", createdAt: d(14) },
  { id: "ESP-24021", name: "Bilal Ahmed", dob: "1991-11-22", sex: "Male", phone: "+92 300 1234555", assignedDoctor: "Dr. Javeria", consent: "Granted", history: "Athlete, routine screening.", notes: "", createdAt: d(30) },
  { id: "ESP-24022", name: "Zainab Hussain", dob: "1948-03-03", sex: "Female", phone: "+92 300 1234666", assignedDoctor: "Dr. Sana Malik", consent: "Granted", history: "Atrial fibrillation.", notes: "Image quality often limited.", createdAt: d(90) },
  { id: "ESP-24023", name: "Omar Farooq", dob: "1970-12-14", sex: "Male", phone: "+92 300 1234777", assignedDoctor: "Dr. Javeria", consent: "Withdrawn", history: "Cardiomyopathy under investigation.", notes: "Consent withdrawn — data use restricted.", createdAt: d(150) },
];

export function mockClassification(label: string, conf: number): NonNullable<Scan["classification"]> {
  const labels = ACTIVE_TASK.labels;
  const rest = (1 - conf) / (labels.length - 1);
  return {
    status: "done",
    label,
    confidence: conf,
    probs: labels.map((l) => ({ label: l, p: l === label ? conf : rest })),
    modelVersion: ACTIVE_TASK.classifierVersion,
  };
}
const cls = mockClassification;
const segOk: Scan["segmentation"] = { status: "done", modelVersion: ACTIVE_TASK.segmenterVersion };
const meas = (area: string | null): Scan["measurements"] => ({ lvEndoArea: area, lvVolume: null, ef: null });

export const seedScans: Scan[] = [
  { id: "SC-1042", patientId: "ESP-24017", uploadedBy: "user", date: d(1, 9), scanType: "Echocardiography", view: "4CH", phase: "ED", status: "Awaiting Review", seed: 3, quality: "Good", classification: cls("Normal", 0.87), segmentation: segOk, measurements: meas("31.4 cm²"), analyzedAt: d(1, 9), notes: "Uploaded from clinic printout." },
  { id: "SC-1039", patientId: "ESP-24017", uploadedBy: "user", date: d(9, 14), scanType: "Echocardiography", view: "4CH", phase: "ES", status: "Reviewed", seed: 7, quality: "Medium", classification: cls("Normal", 0.79), segmentation: segOk, measurements: meas("22.1 cm²"), analyzedAt: d(9, 14) },
  { id: "SC-1031", patientId: "ESP-24017", uploadedBy: "user", date: d(25, 11), scanType: "Echocardiography", view: "2CH", phase: "Not specified", status: "Failed", seed: 11, quality: "Poor", classification: { status: "failed", modelVersion: ACTIVE_TASK.classifierVersion }, segmentation: { status: "skipped", modelVersion: ACTIVE_TASK.segmenterVersion }, measurements: meas(null), notes: "Blurry photo of screen." },
  { id: "SC-1041", patientId: "ESP-24018", uploadedBy: "doctor", date: d(2, 10), scanType: "Echocardiography", view: "4CH", phase: "ED", status: "Awaiting Review", seed: 5, quality: "Good", classification: cls("Borderline", 0.64), segmentation: segOk, measurements: meas("35.8 cm²"), analyzedAt: d(2, 10) },
  { id: "SC-1040", patientId: "ESP-24019", uploadedBy: "doctor", date: d(2, 15), scanType: "Echocardiography", view: "4CH", phase: "ES", status: "Awaiting Review", seed: 9, quality: "Medium", classification: cls("Abnormal", 0.81), segmentation: { status: "failed", modelVersion: ACTIVE_TASK.segmenterVersion, error: "Low contrast at apex — mask confidence below threshold" }, measurements: meas(null), analyzedAt: d(2, 15) },
  { id: "SC-1038", patientId: "ESP-24019", uploadedBy: "doctor", date: d(40, 9), scanType: "Echocardiography", view: "4CH", phase: "ED", status: "Reviewed", seed: 13, quality: "Good", classification: cls("Abnormal", 0.77), segmentation: segOk, measurements: meas("41.2 cm²"), analyzedAt: d(40, 9) },
  { id: "SC-1037", patientId: "ESP-24021", uploadedBy: "doctor", date: d(4, 12), scanType: "Echocardiography", view: "4CH", phase: "ED", status: "Reviewed", seed: 17, quality: "Good", classification: cls("Normal", 0.92), segmentation: segOk, measurements: meas("33.0 cm²"), analyzedAt: d(4, 12) },
  { id: "SC-1036", patientId: "ESP-24022", uploadedBy: "doctor", date: d(6, 16), scanType: "Echocardiography", view: "2CH", phase: "ES", status: "Completed", seed: 19, quality: "Poor", classification: cls("Borderline", 0.55), segmentation: segOk, measurements: meas("19.6 cm²"), analyzedAt: d(6, 16) },
  { id: "SC-1035", patientId: "ESP-24020", uploadedBy: "doctor", date: d(3, 8), scanType: "Echocardiography", view: "4CH", phase: "ED", status: "Processing", seed: 23, quality: "Medium", classification: { status: "running", modelVersion: ACTIVE_TASK.classifierVersion }, segmentation: { status: "pending", modelVersion: ACTIVE_TASK.segmenterVersion } },
  { id: "SC-1034", patientId: "ESP-24018", uploadedBy: "doctor", date: d(70, 10), scanType: "Echocardiography", view: "4CH", phase: "ES", status: "Reviewed", seed: 29, quality: "Good", classification: cls("Normal", 0.71), segmentation: segOk, measurements: meas("24.9 cm²"), analyzedAt: d(70, 10) },
];

export const seedReviews: Review[] = [
  { id: "RV-501", scanId: "SC-1039", doctor: "Dr. Javeria", date: d(8, 10), notes: "AI contour follows endocardial border reasonably. No action required.", observations: "Adequate 4CH view, mild foreshortening.", action: "Reviewed" },
  { id: "RV-499", scanId: "SC-1038", doctor: "Dr. Javeria", date: d(39, 11), notes: "Agree a formal echo report is needed; correlate with clinical history.", observations: "Apical region hypokinetic on visual assessment.", action: "Reviewed" },
  { id: "RV-498", scanId: "SC-1037", doctor: "Dr. Javeria", date: d(3, 13), notes: "Normal appearance on visual review.", observations: "Good image quality.", action: "Reviewed" },
  { id: "RV-470", scanId: "SC-1034", doctor: "Dr. Imran Qureshi", date: d(68, 9), notes: "Reviewed. Repeat in 6 months.", observations: "", action: "Reviewed" },
];

export const seedNotifications: Notification[] = [
  { id: "N1", role: "user", title: "Analysis complete", body: "Scan SC-1042 has been analysed and is awaiting doctor review.", date: d(1, 9), read: false, href: "/user/results/SC-1042" },
  { id: "N2", role: "user", title: "Doctor reviewed your scan", body: "Dr. Javeria reviewed SC-1039.", date: d(8, 10), read: true, href: "/user/results/SC-1039" },
  { id: "N3", role: "doctor", title: "New scan awaiting review", body: "SC-1042 (ESP-24017) uploaded via user portal.", date: d(1, 9), read: false, href: "/doctor/viewer/SC-1042" },
  { id: "N4", role: "doctor", title: "Segmentation failed", body: "SC-1040: classification succeeded, segmentation failed.", date: d(2, 15), read: false, href: "/doctor/viewer/SC-1040" },
  { id: "N5", role: "research", title: "Experiment finished", body: "EXP-014 (U-Net + attention) completed 80 epochs.", date: d(1, 18), read: false, href: "/research/experiments" },
  { id: "N6", role: "research", title: "Validation errors", body: "3 uploads rejected: unsupported format (.dcm).", date: d(2, 7), read: false, href: "/research/logs" },
];

export const seedAudit: AuditEntry[] = [
  { id: "A1", date: d(1, 9), actor: "Javeria", role: "user", action: "Uploaded scan", target: "SC-1042" },
  { id: "A2", date: d(3, 13), actor: "Dr. Javeria", role: "doctor", action: "Marked reviewed", target: "SC-1037" },
  { id: "A3", date: d(3, 13), actor: "Dr. Javeria", role: "doctor", action: "Viewed patient record", target: "ESP-24021" },
  { id: "A4", date: d(8, 10), actor: "Dr. Javeria", role: "doctor", action: "Marked reviewed", target: "SC-1039" },
  { id: "A5", date: d(14, 9), actor: "Dr. Imran Qureshi", role: "doctor", action: "Created patient", target: "ESP-24020" },
];
