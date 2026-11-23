import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import PwaRegister from "@/components/PwaRegister";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "EchoScan — Intelligent Imaging. Clearer Insights.",
  description: "AI-assisted echocardiography analysis platform (educational & research prototype).",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "EchoScan", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#14263B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        <StoreProvider>{children}</StoreProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
