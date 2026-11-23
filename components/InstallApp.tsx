"use client";

import { useEffect, useState } from "react";
import { Download, Share, PlusSquare, WifiOff } from "lucide-react";
import { Modal } from "./ui";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

function useInstallState() {
  const [, force] = useState(0);
  const [standalone, setStandalone] = useState(true);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    setStandalone(window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    return () => {
      listeners.delete(l);
    };
  }, []);
  return { canPrompt: !!deferred, standalone, ios };
}

/** "Install app" button: native prompt on Chrome/Edge/Android, instructions on iOS Safari. Hidden once installed. */
export default function InstallApp({ variant = "ghost", className = "" }: { variant?: "ghost" | "primary" | "hero" | "icon"; className?: string }) {
  const { canPrompt, standalone, ios } = useInstallState();
  const [help, setHelp] = useState(false);
  if (standalone || (!canPrompt && !ios)) return null;

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      deferred = null;
      listeners.forEach((l) => l());
    } else setHelp(true);
  };

  const cls =
    variant === "primary" ? "btn-primary" : variant === "hero" ? "btn border border-white/20 px-5 py-3 text-white hover:bg-white/10" : variant === "icon" ? "rounded-xl p-2 text-muted hover:bg-surface2" : "btn-ghost";

  return (
    <>
      <button onClick={install} className={`${cls} ${className}`} title="Install EchoScan app" aria-label="Install app">
        <Download className="h-4 w-4" />
        {variant !== "icon" && "Install app"}
      </button>
      <Modal open={help} onClose={() => setHelp(false)} title="Install EchoScan on your iPhone / iPad">
        <ol className="space-y-3 text-sm text-ink">
          <li className="flex items-center gap-3"><Share className="h-5 w-5 text-medblue" /> Tap the <b>Share</b> button in Safari&apos;s toolbar.</li>
          <li className="flex items-center gap-3"><PlusSquare className="h-5 w-5 text-medblue" /> Choose <b>Add to Home Screen</b>.</li>
          <li className="flex items-center gap-3"><Download className="h-5 w-5 text-medblue" /> Tap <b>Add</b> — EchoScan opens full-screen like a native app.</li>
        </ol>
      </Modal>
    </>
  );
}

/** Small banner shown while the device is offline. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="no-print fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-amber-500 px-3 py-1.5 text-xs font-medium text-white">
      <WifiOff className="h-3.5 w-3.5" /> You&apos;re offline — showing saved data. Uploads will be unavailable until you reconnect.
    </div>
  );
}
