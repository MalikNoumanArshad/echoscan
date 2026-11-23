"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ImagePlus, UploadCloud, X, FileImage, Lock, Sparkles, Loader2 } from "lucide-react";
import EchoImage from "./EchoImage";
import { Card, Modal } from "./ui";
import { useStore, nextScanId } from "@/lib/store";
import type { Phase, Role, View } from "@/lib/types";

const ACCEPT = ["image/png", "image/jpeg"];
const MAX_MB = 10;

async function downscale(src: string, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = src;
  });
}

export default function UploadForm({ patientId, role, processingHref }: { patientId: string; role: Role; processingHref: (id: string) => string }) {
  const { scans, addScan, session, log, toast } = useStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [useSample, setUseSample] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("4CH");
  const [phase, setPhase] = useState<Phase>("ED");
  const [scanType, setScanType] = useState("Echocardiography");
  const [notes, setNotes] = useState("");
  const [cam, setCam] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFile = async (f?: File) => {
    setError("");
    if (!f) return;
    if (!ACCEPT.includes(f.type)) {
      setError(`Unsupported format "${f.name.split(".").pop()}". Please upload PNG, JPG or JPEG. (NIfTI / DICOM support is planned.)`);
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`File is too large (${(f.size / 1048576).toFixed(1)} MB). Maximum is ${MAX_MB} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setPreview(await downscale(reader.result as string));
        setFileName(f.name);
        setUseSample(false);
      } catch {
        setError("The image could not be read. It may be corrupted.");
      }
    };
    reader.readAsDataURL(f);
  };

  const clear = () => {
    setPreview(null);
    setUseSample(false);
    setFileName("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const submit = () => {
    if (!preview && !useSample) return setError("Please choose an image, capture one, or use the sample image.");
    setSubmitting(true);
    const id = nextScanId(scans);
    addScan({
      id,
      patientId,
      uploadedBy: role,
      ownerEmail: session?.email,
      date: new Date().toISOString(),
      scanType,
      view,
      phase,
      notes,
      status: "Processing",
      seed: Math.floor(Math.random() * 900) + 50,
      imageDataUrl: preview ?? undefined,
      fileName: fileName || "sample-4ch.png",
    });
    log("Uploaded scan", id);
    toast("Upload started");
    router.push(processingHref(id));
  };

  const has = !!preview || useSample;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <Card title="Scan image">
          {!has ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${drag ? "border-medblue bg-medblue/5" : "border-line bg-surface2"}`}
            >
              <div className="rounded-2xl bg-medblue/10 p-4 text-medblue">
                <UploadCloud className="h-8 w-8" />
              </div>
              <p className="mt-4 font-medium text-ink">Drag & drop your echo image here</p>
              <p className="mt-1 text-sm text-muted">PNG, JPG or JPEG · up to {MAX_MB} MB</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button className="btn-primary" onClick={() => inputRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" /> Browse files
                </button>
                <button className="btn-ghost" onClick={() => setCam(true)}>
                  <Camera className="h-4 w-4" /> Use camera
                </button>
                <button className="btn-ghost" onClick={() => setUseSample(true)}>
                  <Sparkles className="h-4 w-4" /> Use sample image
                </button>
              </div>
              <input ref={inputRef} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            </div>
          ) : (
            <div>
              <div className="relative overflow-hidden rounded-2xl bg-black">
                <div className="mx-auto aspect-[400/340] max-h-[420px]">
                  <EchoImage seed={42} view={view} phase={phase === "Not specified" ? "ED" : phase} imageUrl={preview ?? undefined} />
                </div>
                <button onClick={clear} className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80" aria-label="Remove image">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                <FileImage className="h-4 w-4" /> {useSample ? "Illustrative sample image (no real patient data)" : fileName}
              </div>
            </div>
          )}
          {error && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">{error}</p>}
        </Card>
        <Card title="Supported formats">
          <div className="flex flex-wrap gap-2 text-xs">
            {["PNG", "JPG", "JPEG"].map((f) => (
              <span key={f} className="rounded-full bg-teal/10 px-3 py-1 font-medium text-teal-600">{f} · supported</span>
            ))}
            {["DICOM", "NIfTI (.nii.gz)", "3D volumes (CT/MRI)"].map((f) => (
              <span key={f} className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1 font-medium text-muted ring-1 ring-line">
                <Lock className="h-3 w-3" /> {f} · future
              </span>
            ))}
          </div>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card title="Scan details">
          <div className="space-y-4">
            <div>
              <label className="label">Scan type</label>
              <select className="input" value={scanType} onChange={(e) => setScanType(e.target.value)}>
                <option>Echocardiography</option>
                <option disabled>Thyroid ultrasound (future)</option>
                <option disabled>CT / MRI volume (future)</option>
              </select>
            </div>
            <div>
              <label className="label">View</label>
              <div className="grid grid-cols-2 gap-2">
                {(["4CH", "2CH"] as View[]).map((v) => (
                  <button key={v} onClick={() => setView(v)} className={`rounded-xl border px-3 py-2 text-sm font-medium ${view === v ? "border-medblue bg-medblue/5 text-medblue" : "border-line text-ink"}`}>
                    {v === "4CH" ? "Apical 4-Chamber" : "Apical 2-Chamber"}
                  </button>
                ))}
              </div>
              {view === "2CH" && <p className="mt-1 text-[11px] text-amber-600">2CH analysis is experimental in this prototype — the active model targets 4CH.</p>}
            </div>
            <div>
              <label className="label">Cardiac phase</label>
              <div className="grid grid-cols-3 gap-2">
                {(["ED", "ES", "Not specified"] as Phase[]).map((p) => (
                  <button key={p} onClick={() => setPhase(p)} className={`rounded-xl border px-2 py-2 text-xs font-medium ${phase === p ? "border-medblue bg-medblue/5 text-medblue" : "border-line text-ink"}`}>
                    {p === "ED" ? "End-diastole" : p === "ES" ? "End-systole" : "Not specified"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Notes (optional)</label>
              <textarea className="input min-h-[90px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. image taken from clinic report" />
            </div>
            <button className="btn-teal w-full py-3" onClick={submit} disabled={!has || submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload & Analyze
            </button>
            <p className="text-center text-[11px] text-muted">Analysis is simulated in this prototype — results are demo outputs.</p>
          </div>
        </Card>
      </div>

      <CameraModal open={cam} onClose={() => setCam(false)} onCapture={(url) => { setPreview(url); setFileName("camera-capture.jpg"); setUseSample(false); setCam(false); }} />
    </div>
  );
}

function CameraModal({ open, onClose, onCapture }: { open: boolean; onClose: () => void; onCapture: (url: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState("");
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!open) return;
    setErr("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setErr("Camera capture is not supported on this device/browser.");
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setErr("Camera permission was denied or no camera is available."));
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  const snap = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
    c.width = v.videoWidth * k;
    c.height = v.videoHeight * k;
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    onCapture(c.toDataURL("image/jpeg", 0.85));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Capture with camera"
      wide
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={snap} disabled={!!err}>
            <Camera className="h-4 w-4" /> Capture
          </button>
        </>
      }
    >
      {err ? (
        <p className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-700">{err}</p>
      ) : (
        <div className="overflow-hidden rounded-xl bg-black">
          <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-contain" />
        </div>
      )}
      <p className="mt-3 text-xs text-muted">Tip: hold the device parallel to the screen/printout and avoid glare.</p>
    </Modal>
  );
}
