import type { Phase, View } from "./types";

/** Patient-independent sample IDs (no PHI). Demo metadata. */
export interface Sample {
  id: string;
  seed: number;
  view: View;
  phase: Phase;
  quality: "Good" | "Medium" | "Poor";
  width: number;
  height: number;
  split: "Train" | "Validation" | "Test";
}

export const SAMPLES: Sample[] = Array.from({ length: 12 }, (_, i) => {
  const seed = 31 + i * 6;
  return {
    id: `CAMUS-S-${String(100 + i * 37).padStart(4, "0")}`,
    seed,
    view: i % 3 === 2 ? "2CH" : "4CH",
    phase: i % 2 ? "ES" : "ED",
    quality: (["Good", "Medium", "Good", "Poor"] as const)[i % 4],
    width: [549, 591, 630, 778][i % 4],
    height: [778, 843, 908, 1038][i % 4],
    split: i % 10 === 9 ? "Test" : i % 10 === 8 ? "Validation" : "Train",
  };
});

export function histogram(seed: number) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: 32 }, (_, i) => {
    const x = i * 8;
    const dark = 900 * Math.exp(-Math.pow((x - 10) / 14, 2));
    const tissue = 380 * Math.exp(-Math.pow((x - 95 - seed % 20) / 45, 2));
    const bright = 60 * Math.exp(-Math.pow((x - 210) / 25, 2));
    return { bin: x, count: Math.round(dark + tissue + bright + r() * 30) };
  });
}
