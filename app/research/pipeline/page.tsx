"use client";

import { useState } from "react";
import { Save, FileJson, Lock, Plus, X, ChevronRight } from "lucide-react";
import { Card, Modal, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ACTIVE_TASK } from "@/lib/mock-data";

const MODALITIES = [
  { id: "echo", label: "Echocardiography (2D US)", enabled: true },
  { id: "thyroid", label: "Thyroid ultrasound", enabled: false },
  { id: "ctmri", label: "CT / MRI (3D volume)", enabled: false },
];

function Future({ children }: { children: React.ReactNode }) {
  return <span className="ml-1 inline-flex items-center gap-1 rounded bg-surface2 px-1.5 py-0.5 text-[10px] text-muted ring-1 ring-line"><Lock className="h-2.5 w-2.5" /> {children}</span>;
}

export default function Pipeline() {
  const { toast, log } = useStore();
  const [cfg, setCfg] = useState({
    modality: "echo",
    input: "2d",
    views: { "4CH": true, "2CH": false },
    formats: { png: true, jpg: true, jpeg: true },
    task: ACTIVE_TASK.name,
    labels: [...ACTIVE_TASK.labels],
    resize: 256,
    normalization: "z-score",
    clahe: false,
    cropSector: true,
    qualityGate: 0.5,
    classifier: ACTIVE_TASK.classifierVersion,
    segmenter: ACTIVE_TASK.segmenterVersion,
    segEnabled: true,
  });
  const [lbl, setLbl] = useState("");
  const [json, setJson] = useState(false);
  const set = (patch: Partial<typeof cfg>) => setCfg({ ...cfg, ...patch });

  return (
    <>
      <PageHeader
        title="Pipeline configuration"
        subtitle="Modular configuration for modality, inputs, labels, preprocessing and models."
        actions={
          <>
            <button className="btn-ghost" onClick={() => setJson(true)}><FileJson className="h-4 w-4" /> View JSON</button>
            <button className="btn-primary" onClick={() => { log("Updated pipeline config", cfg.task); toast("Pipeline configuration saved (local demo)"); }}><Save className="h-4 w-4" /> Save configuration</button>
          </>
        }
      />

      {/* flow */}
      <div className="card mb-6 overflow-x-auto p-4">
        <div className="flex min-w-max items-center gap-1 text-xs">
          {["Upload", "Validate", "Preprocess", "Quality gate", "Classifier", "Segmenter", "Measurements", "Storage", "Role views"].map((s, i, a) => (
            <span key={s} className="flex items-center gap-1">
              <span className={`rounded-lg px-3 py-2 font-medium ${s === "Segmenter" && !cfg.segEnabled ? "bg-surface2 text-muted line-through" : s === "Classifier" || s === "Segmenter" ? "bg-medblue/20 text-sky-300" : "bg-surface2 text-ink"}`}>{s}</span>
              {i < a.length - 1 && <ChevronRight className="h-4 w-4 text-muted" />}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted">Classifier and segmenter are independent branches — either can fail without invalidating the other.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="1 · Modality & input">
          <label className="label">Imaging modality</label>
          <div className="space-y-2">
            {MODALITIES.map((m) => (
              <label key={m.id} className={`flex items-center gap-2 rounded-xl border border-line p-3 text-sm ${m.enabled ? "cursor-pointer" : "opacity-60"}`}>
                <input type="radio" className="accent-teal" disabled={!m.enabled} checked={cfg.modality === m.id} onChange={() => set({ modality: m.id })} />
                {m.label} {!m.enabled && <Future>future</Future>}
              </label>
            ))}
          </div>
          <label className="label mt-4">Input type</label>
          <div className="flex gap-2">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-line p-3 text-sm"><input type="radio" className="accent-teal" checked={cfg.input === "2d"} onChange={() => set({ input: "2d" })} /> 2D image</label>
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-line p-3 text-sm opacity-60"><input type="radio" disabled /> 3D volume <Future>future</Future></label>
          </div>
          <label className="label mt-4">Views (CAMUS)</label>
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-teal" checked={cfg.views["4CH"]} onChange={(e) => set({ views: { ...cfg.views, "4CH": e.target.checked } })} /> Apical 4CH</label>
            <label className="flex items-center gap-2 opacity-60"><input type="checkbox" disabled checked={cfg.views["2CH"]} readOnly /> Apical 2CH <Future>planned</Future></label>
          </div>
          <label className="label mt-4">Supported formats</label>
          <div className="flex flex-wrap gap-4 text-sm">
            {(["png", "jpg", "jpeg"] as const).map((f) => (
              <label key={f} className="flex items-center gap-2 uppercase"><input type="checkbox" className="accent-teal" checked={cfg.formats[f]} onChange={(e) => set({ formats: { ...cfg.formats, [f]: e.target.checked } })} /> {f}</label>
            ))}
            <span className="flex items-center text-muted">NIfTI <Future>future</Future></span>
            <span className="flex items-center text-muted">DICOM <Future>future</Future></span>
          </div>
        </Card>

        <Card title="2 · Classification task">
          <label className="label">Task name</label>
          <input className="input" value={cfg.task} onChange={(e) => set({ task: e.target.value })} />
          <label className="label mt-4">Output labels</label>
          <div className="flex flex-wrap gap-2">
            {cfg.labels.map((l) => (
              <span key={l} className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-xs ring-1 ring-line">{l}<button onClick={() => set({ labels: cfg.labels.filter((x) => x !== l) })}><X className="h-3 w-3 text-muted" /></button></span>
            ))}
          </div>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = lbl.trim(); if (v && !cfg.labels.includes(v)) set({ labels: [...cfg.labels, v] }); setLbl(""); }}>
            <input className="input" value={lbl} onChange={(e) => setLbl(e.target.value)} placeholder="Add label" />
            <button className="btn-ghost"><Plus className="h-4 w-4" /></button>
          </form>
          <label className="label mt-4">Classifier model</label>
          <select className="input" value={cfg.classifier} onChange={(e) => set({ classifier: e.target.value })}>
            <option>echo-cls-resnet18 v0.3.1</option>
            <option>echo-cls-effb0 v0.1.0</option>
          </select>
        </Card>

        <Card title="3 · Preprocessing">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Resize to</label>
              <select className="input" value={cfg.resize} onChange={(e) => set({ resize: +e.target.value })}>{[128, 224, 256, 512].map((s) => <option key={s} value={s}>{s}×{s}</option>)}</select>
            </div>
            <div>
              <label className="label">Intensity normalisation</label>
              <select className="input" value={cfg.normalization} onChange={(e) => set({ normalization: e.target.value })}><option>z-score</option><option>min-max [0,1]</option><option>none</option></select>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-teal" checked={cfg.clahe} onChange={(e) => set({ clahe: e.target.checked })} /> CLAHE contrast enhancement</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-teal" checked={cfg.cropSector} onChange={(e) => set({ cropSector: e.target.checked })} /> Crop to ultrasound sector</label>
            <div className="sm:col-span-2">
              <label className="label">Quality gate threshold: <span className="font-mono">{cfg.qualityGate.toFixed(2)}</span></label>
              <input type="range" min={0} max={1} step={0.05} value={cfg.qualityGate} onChange={(e) => set({ qualityGate: +e.target.value })} className="w-full accent-teal" />
            </div>
          </div>
        </Card>

        <Card title="4 · Segmentation module">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-teal" checked={cfg.segEnabled} onChange={(e) => set({ segEnabled: e.target.checked })} /> Enable segmentation module</label>
          <label className="label mt-4">Segmentation model</label>
          <select className="input" disabled={!cfg.segEnabled} value={cfg.segmenter} onChange={(e) => set({ segmenter: e.target.value })}>
            <option>lv-seg-unet v0.5.0</option>
            <option>lv-seg-unet v0.6.0-rc</option>
          </select>
          <label className="label mt-4">Structures</label>
          <div className="flex flex-wrap gap-2 text-xs">
            {["LV endocardium", "LV myocardium", "Left atrium"].map((s) => <span key={s} className="rounded-full bg-teal/10 px-3 py-1 text-teal">{s}</span>)}
            <span className="rounded-full bg-surface2 px-3 py-1 text-muted ring-1 ring-line">Thyroid nodule (future)</span>
          </div>
          <label className="label mt-4">Derived measurements</label>
          <p className="text-xs text-muted">LV area (requires pixel spacing) · LV volume & EF disabled until biplane ED/ES pairing is validated.</p>
        </Card>
      </div>

      <Modal open={json} onClose={() => setJson(false)} title="pipeline.config.json" wide>
        <pre className="max-h-[60vh] overflow-auto rounded-xl bg-black/40 p-4 font-mono text-xs text-teal">{JSON.stringify(cfg, null, 2)}</pre>
      </Modal>
    </>
  );
}
