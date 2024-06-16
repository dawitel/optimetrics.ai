import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { NextUiProvider } from "@/providers/NextUiProvider";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VerasityAI | Your AI marketing assistant",
  description: "AI enabled marketing site analyzer, SEO and A/B tester",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <NextUiProvider>{children}</NextUiProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
