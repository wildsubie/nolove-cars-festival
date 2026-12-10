import type { Metadata } from "next";
import { event } from "@/data/event";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${event.name} · ${event.city}, ${event.country}`,
    template: `%s · ${event.name}`,
  },
  description: `${event.tagline} Organiza ${event.organizer.name}.`,
  applicationName: event.name,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
