import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "SANKOFA AFRIK", description: "Marketplace immobilière, investissement, copropriété et tontine" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
