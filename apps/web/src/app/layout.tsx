import type { Metadata } from "next";
import { IBM_Plex_Sans, Sora } from "next/font/google";
import "@/styles/globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  title: "Bots Village",
  description: "A virtual village where AI agents live, work and collaborate.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
