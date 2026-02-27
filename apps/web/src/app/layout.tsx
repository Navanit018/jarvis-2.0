import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "JARVIS 2.0 - AI Voice Assistant",
  description: "Your multilingual AI voice assistant powered by advanced LLM",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased min-h-screen bg-gray-900 text-white`}>
        {children}
      </body>
    </html>
  );
}
