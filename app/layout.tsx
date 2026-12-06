import type { Metadata, Viewport } from "next";
import "./globals.css";
import SWRegister from "./SWRegister";

export const metadata: Metadata = {
  title: "Keuanganku",
  description: "Catat pemasukan & pengeluaran harian",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Keuanganku",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-zinc-950 text-zinc-100">
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
