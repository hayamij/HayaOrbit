import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AppDataProvider } from "@/components/providers/app-data-provider";
import { ThemeSync } from "@/components/providers/theme-sync";
import { AppHeader } from "@/components/layout/app-header";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HayaOrbit",
  description: "Monochrome personal command center for digital check-ins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <ThemeProvider>
          <AppDataProvider>
            <ThemeSync />
            <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-200 dark:from-zinc-950 dark:to-black">
              <AppHeader />
              <main className="mx-auto w-full max-w-7xl px-4 py-5 md:px-6">{children}</main>
            </div>
          </AppDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
