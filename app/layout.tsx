import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700", "800"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "EduCard: Save More. Live Better.", template: "%s · EduCard" },
  description: SITE.description,
  applicationName: "EduCard",
  keywords: ["EduCard", "discount card", "Baku discounts", "Azerbaijan", "student discount", "endirim kartı", "membership"],
  openGraph: { type: "website", siteName: "EduCard", title: "EduCard: Save More. Live Better.", description: SITE.description, images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "EduCard" }] },
  twitter: { card: "summary_large_image", title: "EduCard: Save More. Live Better.", description: SITE.description, images: ["/brand/og.png"] },
  icons: { icon: "/icon.svg", apple: "/brand/apple-icon.png" },
};

export const viewport: Viewport = { themeColor: "#030b18", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-navy-950">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
