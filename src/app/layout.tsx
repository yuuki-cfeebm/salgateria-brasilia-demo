import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Baloo_2, Inter } from "next/font/google";
import { siteUrl } from "@/lib/storeMetadata";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Fonte dos títulos
const baloo = Baloo_2({ subsets: ["latin"], variable: "--font-baloo", weight: ["600", "700", "800"], display: "swap" });

/** Título, descrição e prévia do link ficam em src/app/page.tsx (ver src/lib/storeMetadata.ts) */
export const metadata: Metadata = {
  metadataBase: siteUrl(),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${baloo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
