import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LearningProvider } from "@/components/LearningProvider";
import { PlaygroundDrawer } from "@/components/PlaygroundDrawer";
import { SearchModal } from "@/components/SearchModal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pythonify — Complete Python 3.15 Learning Platform",
  description:
    "Interactive TypeScript & Next.js learning platform built on all official Python 3.15 documentation pages, every syntax construct, and an in-browser Python playground.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-black text-white">
        <LearningProvider>
          {children}
          <SearchModal />
          <PlaygroundDrawer />
        </LearningProvider>
      </body>
    </html>
  );
}
