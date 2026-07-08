import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Create Planet - Creator Studio",
  description: "Magical tools to forge flashcards and weave stories.",
};

import { AimakeOrbit } from "@/components/AimakeOrbit";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full font-sans text-slate-800 bg-slate-50">
        {children}
        <AimakeOrbit />
      </body>
    </html>
  );
}
