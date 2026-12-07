import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Baloo_2, Bricolage_Grotesque, Inter } from "next/font/google";
import { siteUrl } from "@/lib/storeMetadata";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["500", "700", "800"],
  display: "swap",
});
// Fonte dos títulos da salgateria (só é baixada nas páginas que a usam)
const baloo = Baloo_2({
  subsets: ["latin"],
  variable: "--font-baloo",
  weight: ["600", "700", "800"],
  display: "swap",
  preload: false,
});

/** Metadados e tema de cada loja ficam na página dela (ver src/lib/storeMetadata.ts e src/lib/theme.ts) */
export const metadata: Metadata = {
  metadataBase: siteUrl(),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${bricolage.variable} ${baloo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
