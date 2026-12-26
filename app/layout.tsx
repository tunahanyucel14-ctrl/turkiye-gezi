import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Türkiye Gezi — Gezilerini haritaya taşı",
  description: "Türkiye'yi keşfet, gezdiğin yerleri kaydet, anılarını biriktir. Tamamen ücretsiz.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
