# EchoScan — Clickable Prototype

**Intelligent Imaging. Clearer Insights.**

Frontend prototype of an AI-assisted echocardiography analysis platform with three role-specific portals on one shared architecture. **All data is fictional. The AI pipeline is simulated. No backend is connected.**

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

Use the role cards on `/login`, or "Demo: switch role" in the profile menu, to preview each portal. To restore the sample data, use User → Profile → Reset demo data.

## Structure

| Path | Purpose |
|---|---|
| `app/` | Landing, auth, and `user/`, `doctor/`, `research/` portals (App Router) |
| `components/AppShell.tsx` | Role-based sidebar, top bar, notifications, mobile bottom nav, access guard |
| `components/EchoImage.tsx` | Generated SVG echo frame with LV endo/myo/LA masks (illustrative, not real data) |
| `components/ImageViewport.tsx` | Zoom, pan and brightness/contrast viewer |
| `components/UploadForm.tsx`, `ProcessingView.tsx` | Upload (drag-drop or camera) and the simulated pipeline |
| `components/ReportView.tsx` | Printable report (PDF through the browser print dialog) |
| `lib/store.tsx` | Mock store standing in for FastAPI + PostgreSQL (saved to localStorage) |
| `lib/mock-data.ts`, `lib/research-data.ts` | Fictional patients and scans; demo metrics |
| `lib/simulate.ts` | Pipeline stages and deterministic mock outputs |

## Planned backend integration
Replace the actions in `lib/store.tsx` and `lib/simulate.ts` with calls to a FastAPI service that runs PyTorch inference. Classification and segmentation should return their status separately, as this UI already expects.
