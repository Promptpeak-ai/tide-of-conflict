import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tide of Conflict - Global Armed Conflict Visualization",
  description: "Interactive visualization of global armed conflict data from the Uppsala Conflict Data Program (UCDP). Explore 385,000+ conflict events from 1989-2024 with real-time filtering, timeline animation, and detailed event information.",
  keywords: "conflict data, UCDP, war visualization, peace research, global conflicts, data visualization",
  authors: [{ name: "UCDP Visualization" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  openGraph: {
    title: "Tide of Conflict - Global Armed Conflict Visualization",
    description: "Interactive visualization of global armed conflict data from 1989-2024",
    type: "website",
    siteName: "Tide of Conflict"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
