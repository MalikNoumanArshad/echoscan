import { ACTIVE_TASK, mockClassification } from "./mock-data";
import type { Scan } from "./types";

/**
 * SIMULATED pipeline. Produces deterministic MOCK outputs from a seed so the
 * UI flow can be demonstrated. No image content is analysed.
 */
export const PIPELINE_STAGES = [
  { key: "upload", label: "Image upload", detail: "Transferring file to secure storage" },
  { key: "validate", label: "File validation", detail: "Format, size and dimension checks" },
  { key: "preprocess", label: "Preprocessing", detail: "Grayscale, resize 256×256, intensity normalisation" },
  { key: "quality", label: "Image quality check", detail: "Estimating view quality (Good / Medium / Poor)" },
  { key: "classify", label: "Classification", detail: "Independent module — " + ACTIVE_TASK.classifierVersion },
  { key: "segment", label: "LV segmentation", detail: "Independent module — " + ACTIVE_TASK.segmenterVersion },
  { key: "measure", label: "Available measurements", detail: "Only measurements the pipeline can support" },
  { key: "store", label: "Result storage", detail: "Persisting results & audit entry" },
] as const;

export function mockOutcome(seed: number) {
  const labels = ACTIVE_TASK.labels;
  const label = labels[seed % labels.length];
  const confidence = 0.55 + ((seed * 37) % 40) / 100; // 0.55 – 0.94
  const quality: Scan["quality"] = (["Good", "Medium", "Good", "Poor", "Medium"] as const)[seed % 5];
  const classOk = !(quality === "Poor" && seed % 2 === 0);
  const segOk = classOk ? seed % 4 !== 1 : false;
  return {
    quality,
    classification: classOk
      ? mockClassification(label, +confidence.toFixed(2))
      : { status: "failed" as const, modelVersion: ACTIVE_TASK.classifierVersion },
    segmentation: segOk
      ? { status: "done" as const, modelVersion: ACTIVE_TASK.segmenterVersion }
      : {
          status: classOk ? ("failed" as const) : ("skipped" as const),
          modelVersion: ACTIVE_TASK.segmenterVersion,
          error: classOk ? "Endocardial border not detected with sufficient confidence" : "Skipped: input rejected by quality gate",
        },
    measurements: { lvEndoArea: null, lvVolume: null, ef: null },
  };
}
