import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoiceRep — Sales Voice Agent",
  description: "Voice-first sales assistant for post-call notes and follow-ups",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
