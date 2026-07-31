import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "爱创工坊 | Aimake",
  description: "把孩子喜欢的世界，变成今天愿意完成的一次探索。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-slate-800 bg-slate-50">
        {children}
      </body>
    </html>
  );
}
