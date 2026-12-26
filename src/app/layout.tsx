import type { Metadata } from "next";
import { dark } from "@clerk/themes";
import { ClerkProvider } from "@clerk/nextjs";
import { Space_Grotesk, Space_Mono } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { TRPCReactProvider } from "@/trpc/client";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "PATCHBAY — Patch a prompt. Jam a live app.",
  description:
    "Describe a web application in plain English, spin up an isolated Next.js 15 E2B sandbox, and iterate live without losing a single file.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#C8FF2E",
          colorTextOnPrimaryBackground: "#0C0E0A",
          colorBackground: "#1A1C19",
          colorInputBackground: "#0A0B0A",
          colorText: "#F2F4EE",
          colorTextSecondary: "#B8BEB2",
        },
      }}
    >
      <TRPCReactProvider>
        <html lang="en" className="dark">
          <body
            className={`${spaceGrotesk.variable} ${spaceMono.variable} antialiased pb-chassis-grid`}
          >
            <Toaster />
            {children}
          </body>
        </html>
      </TRPCReactProvider>
    </ClerkProvider>
  );
}
