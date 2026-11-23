// All values in this file are DEMONSTRATION data — not from real experiments.

export const datasets = [
  {
    id: "camus",
    name: "CAMUS",
    description:
      "Cardiac Acquisitions for Multi-structure Ultrasound Segmentation — 2D apical 2CH/4CH echocardiography at ED and ES with expert LV endocardium / myocardium / LA annotations.",
    patients: 500,
    images: 2000,
    status: "Active",
    format: "NIfTI (.nii.gz) → converted to PNG for 2D pipeline",
    resolution: "Variable (resampled to 256×256)",
  },
  { id: "echonet", name: "EchoNet-Dynamic", description: "Apical 4CH echo videos with EF labels.", patients: 10030, images: 0, status: "Planned", format: "AVI", resolution: "112×112" },
  { id: "thyroid", name: "Thyroid US", description: "Thyroid nodule ultrasound images.", patients: 0, images: 3493, status: "Future", format: "PNG/JPG", resolution: "Variable" },
];

export const viewDist = [
  { name: "4CH", value: 1000 },
  { name: "2CH", value: 1000 },
];
export const phaseDist = [
  { name: "ED", value: 1000 },
  { name: "ES", value: 1000 },
];
export const qualityDist = [
  { name: "Good", value: 760 },
  { name: "Medium", value: 880 },
  { name: "Poor", value: 360 },
];
export const classDist = [
  { name: "Normal", value: 820 },
  { name: "Borderline", value: 640 },
  { name: "Abnormal", value: 540 },
];
export const splits = [
  { split: "Train", patients: 400, images: 1600, pct: 80 },
  { split: "Validation", patients: 50, images: 200, pct: 10 },
  { split: "Test", patients: 50, images: 200, pct: 10 },
];

export const metrics = { accuracy: 0.842, precision: 0.828, recall: 0.815, f1: 0.821, auc: 0.903 };

export const confusion = {
  labels: ["Normal", "Borderline", "Abnormal"],
  matrix: [
    [72, 8, 2],
    [9, 48, 7],
    [1, 5, 48],
  ],
};

export const classwise = [
  { cls: "Normal", precision: 0.88, recall: 0.88, f1: 0.88, support: 82 },
  { cls: "Borderline", precision: 0.79, recall: 0.75, f1: 0.77, support: 64 },
  { cls: "Abnormal", precision: 0.84, recall: 0.89, f1: 0.86, support: 54 },
];

export const roc = Array.from({ length: 21 }, (_, i) => {
  const fpr = i / 20;
  return {
    fpr,
    Normal: +Math.min(1, Math.pow(fpr, 0.22)).toFixed(3),
    Borderline: +Math.min(1, Math.pow(fpr, 0.38)).toFixed(3),
    Abnormal: +Math.min(1, Math.pow(fpr, 0.27)).toFixed(3),
    chance: fpr,
  };
});
export const pr = Array.from({ length: 21 }, (_, i) => {
  const r = i / 20;
  return {
    recall: r,
    Normal: +(1 - 0.35 * Math.pow(r, 3)).toFixed(3),
    Borderline: +(0.95 - 0.5 * Math.pow(r, 2)).toFixed(3),
    Abnormal: +(0.98 - 0.4 * Math.pow(r, 2.5)).toFixed(3),
  };
});

function curve(epochs: number, start: number, end: number, noise: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5) * noise;
  return Array.from({ length: epochs }, (_, i) => +(end + (start - end) * Math.exp(-i / (epochs / 5)) + rnd()).toFixed(4));
}

export interface Experiment {
  id: string;
  name: string;
  task: "Segmentation" | "Classification";
  arch: string;
  epochs: number;
  date: string;
  version: string;
  split: string;
  bestVal: string;
  status: string;
  train: number[];
  val: number[];
}

export const experiments: Experiment[] = [
  { id: "EXP-014", name: "U-Net + attention gates", task: "Segmentation", arch: "Attention U-Net", epochs: 80, date: "2026-11-22", version: "lv-seg-unet v0.6.0-rc", split: "Patient-level 80/10/10", bestVal: "Dice 0.921", status: "Completed", train: curve(80, 0.9, 0.08, 0.02, 3), val: curve(80, 0.95, 0.13, 0.04, 7) },
  { id: "EXP-013", name: "U-Net baseline", task: "Segmentation", arch: "U-Net (4 levels)", epochs: 60, date: "2026-11-15", version: "lv-seg-unet v0.5.0", split: "Patient-level 80/10/10", bestVal: "Dice 0.904", status: "Completed", train: curve(60, 0.95, 0.1, 0.02, 11), val: curve(60, 1.0, 0.16, 0.04, 13) },
  { id: "EXP-012", name: "ResNet18 transfer", task: "Classification", arch: "ResNet-18 (ImageNet init)", epochs: 40, date: "2026-11-10", version: "echo-cls-resnet18 v0.3.1", split: "Patient-level 80/10/10", bestVal: "F1 0.821", status: "Completed", train: curve(40, 1.1, 0.22, 0.03, 17), val: curve(40, 1.15, 0.41, 0.05, 19) },
  { id: "EXP-011", name: "EfficientNet-B0", task: "Classification", arch: "EfficientNet-B0", epochs: 40, date: "2026-11-03", version: "echo-cls-effb0 v0.1.0", split: "Patient-level 80/10/10", bestVal: "F1 0.803", status: "Completed", train: curve(40, 1.1, 0.25, 0.03, 23), val: curve(40, 1.2, 0.46, 0.05, 29) },
  { id: "EXP-010", name: "Random split (leakage check)", task: "Classification", arch: "ResNet-18", epochs: 30, date: "2026-10-28", version: "—", split: "Image-level random (invalid)", bestVal: "F1 0.912*", status: "Discarded", train: curve(30, 1.1, 0.15, 0.03, 31), val: curve(30, 1.1, 0.2, 0.04, 37) },
];

export const models = [
  { name: "echo-cls-resnet18", version: "v0.3.1", task: "Classification", input: "256×256 grayscale, z-score norm", labels: "Normal, Borderline, Abnormal", dataset: "CAMUS 4CH", status: "Active", created: "2026-11-10" },
  { name: "lv-seg-unet", version: "v0.5.0", task: "Segmentation", input: "256×256 grayscale", labels: "Background, LV endo, LV myo, LA", dataset: "CAMUS 2CH+4CH", status: "Active", created: "2026-11-15" },
  { name: "lv-seg-unet", version: "v0.6.0-rc", task: "Segmentation", input: "256×256 grayscale", labels: "Background, LV endo, LV myo, LA", dataset: "CAMUS 2CH+4CH", status: "Staging", created: "2026-11-22" },
  { name: "echo-cls-effb0", version: "v0.1.0", task: "Classification", input: "224×224 RGB-replicated", labels: "Normal, Borderline, Abnormal", dataset: "CAMUS 4CH", status: "Archived", created: "2026-11-03" },
  { name: "thyroid-cls", version: "—", task: "Classification", input: "TBD", labels: "Benign, Malignant (configurable)", dataset: "Thyroid US (planned)", status: "Planned", created: "—" },
];

export const segSamples = [
  { id: "CAMUS-S-0137", seed: 31, view: "4CH", phase: "ED", quality: "Good", dice: 0.934, iou: 0.876, diceMyo: 0.871, diceLA: 0.902 },
  { id: "CAMUS-S-0211", seed: 37, view: "4CH", phase: "ES", quality: "Medium", dice: 0.911, iou: 0.837, diceMyo: 0.842, diceLA: 0.889 },
  { id: "CAMUS-S-0388", seed: 41, view: "2CH", phase: "ED", quality: "Poor", dice: 0.862, iou: 0.758, diceMyo: 0.791, diceLA: 0.851 },
  { id: "CAMUS-S-0452", seed: 43, view: "4CH", phase: "ED", quality: "Good", dice: 0.947, iou: 0.899, diceMyo: 0.883, diceLA: 0.915 },
];

export const logs = [
  { t: "2026-11-23 09:14:02", level: "INFO", src: "inference", msg: "job=J-88213 scan=<hashed:8f2c> classification done in 142ms (echo-cls-resnet18 v0.3.1)" },
  { t: "2026-11-23 09:14:02", level: "INFO", src: "inference", msg: "job=J-88213 segmentation done in 311ms (lv-seg-unet v0.5.0)" },
  { t: "2026-11-23 08:51:40", level: "WARN", src: "quality", msg: "job=J-88209 image quality score 0.41 < 0.5 — flagged Poor" },
  { t: "2026-11-22 15:02:11", level: "ERROR", src: "inference", msg: "job=J-88190 segmentation failed: mask confidence 0.38 < 0.6 threshold; classification result retained" },
  { t: "2026-11-22 07:30:55", level: "ERROR", src: "validation", msg: "upload rejected: unsupported format '.dcm' (DICOM support planned)" },
  { t: "2026-11-22 07:30:54", level: "ERROR", src: "validation", msg: "upload rejected: file size 24.1MB > 20MB limit" },
  { t: "2026-11-22 07:30:51", level: "ERROR", src: "validation", msg: "upload rejected: image dimensions 64×64 below minimum 128×128" },
  { t: "2026-11-21 18:00:03", level: "INFO", src: "training", msg: "EXP-014 finished epoch 80/80 val_loss=0.131 val_dice=0.921" },
  { t: "2026-11-21 10:12:47", level: "INFO", src: "registry", msg: "lv-seg-unet v0.6.0-rc registered to Staging" },
  { t: "2026-11-20 22:41:09", level: "WARN", src: "worker", msg: "GPU worker gpu-01 memory at 91%; job queue throttled" },
];

export const systemStatus = [
  { name: "API gateway (FastAPI)", detail: "Not connected in prototype" },
  { name: "Inference worker (PyTorch)", detail: "Mock results only" },
  { name: "PostgreSQL", detail: "Browser localStorage used instead" },
  { name: "Secure object storage", detail: "Images kept in browser memory" },
];

export const activity = [
  { day: "Mon", inferences: 42, failures: 2 },
  { day: "Tue", inferences: 58, failures: 1 },
  { day: "Wed", inferences: 37, failures: 4 },
  { day: "Thu", inferences: 66, failures: 2 },
  { day: "Fri", inferences: 71, failures: 3 },
  { day: "Sat", inferences: 18, failures: 0 },
  { day: "Sun", inferences: 25, failures: 1 },
];
