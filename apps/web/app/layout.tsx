import type { Metadata, Viewport } from "next";
import type { ReactElement, ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@openmeet/ui";
import { PortalRuntimeProvider } from "@/components/portal-runtime-provider";
import { PwaRegistration } from "@/components/pwa-registration";
import "@fontsource-variable/inter"; // self-hosted Inter → defines --font-inter without any Google Fonts network fetch (works in build sandboxes and on Vercel)
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Dashboard | OpenMeet",
    template: "%s | OpenMeet",
  },
  description: "OpenMeet is an open-source, self-hostable workspace for meetings, chat, and AI notes.",
};

export const viewport: Viewport = {
  themeColor: "#FF474C",
  width: "device-width",
  initialScale: 1,
};

const OpenMeetThemeProvider = ThemeProvider as unknown as (props: {
  children: ReactNode;
  defaultTheme?: "light" | "dark";
  storageKey?: string;
}) => ReactElement;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="/manifest.webmanifest" rel="manifest" />
        <ThemeScript defaultTheme="light" storageKey="openmeet-theme" />
      </head>
      {/* suppressHydrationWarning: browser extensions inject attributes (e.g. bis_register) into <body> before React hydrates */}
      <body suppressHydrationWarning>
        <OpenMeetThemeProvider defaultTheme="light" storageKey="openmeet-theme">
          <PortalRuntimeProvider>{children}</PortalRuntimeProvider>
          <PwaRegistration />
        </OpenMeetThemeProvider>
      </body>
    </html>
  );
}
