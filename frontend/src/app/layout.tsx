import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Workforce Intelligence | Enterprise AI Analytics Platform",
  description:
    "Measure, optimize, and improve AI adoption across your organization. Track ROI, productivity gains, and identify cost-saving opportunities with explainable AI insights.",
  keywords: ["AI analytics", "workforce intelligence", "AI ROI", "productivity", "enterprise AI"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased dark`}>
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)] font-sans">
        {children}
      </body>
    </html>
  );
}
