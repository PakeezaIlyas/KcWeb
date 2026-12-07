import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", style: ["normal", "italic"] });

const siteUrl = process.env.SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Karan Collection | Luxury Watches, Perfumes & Volleyball Shirts", template: "%s | Karan Collection" },
  description: "Luxury watches, signature perfumes and custom volleyball shirts. Gift-ready packaging, cash on delivery and ordering on WhatsApp.",
  openGraph: { type: "website", siteName: "Karan Collection", images: ["/images/karan-logo.jpg"] },
  icons: { icon: "/images/karan-logo-sm.png" },
};

export const viewport: Viewport = { themeColor: "#fdfbf7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
