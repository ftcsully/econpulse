import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
export const metadata: Metadata = { title: "EconPulse — Economics, in context", description: "A thoughtful economics news reader and understanding check for students." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body className={`${inter.variable} ${space.variable} font-sans`}><Header />{children}<footer className="mx-auto mt-20 max-w-7xl border-t border-line px-6 py-8 text-sm text-slate-500"><span className="font-display font-bold text-ink">EconPulse</span><span className="ml-3">Read widely. Think clearly.</span></footer></body></html>; }
