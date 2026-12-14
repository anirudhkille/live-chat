import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";

import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Font package ships its own CSS; imported purely for side effects.
// oxlint-disable-next-line import/no-unassigned-import
import "@fontsource-variable/geist";
import "./globals.css";

import { Toaster } from "sonner";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "live chat",
    "messaging",
    "real-time chat",
    "group chat",
    "voice calls",
    "video calls",
    "end-to-end encryption",
  ],
  authors: [{ name: "Anirudh Kille", url: "https://github.com/anirudhkille" }],
  creator: "Anirudh Kille",
  publisher: SITE_NAME,
  category: "social",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
};

const themeInitScript = `
try {
  const stored = localStorage.getItem("live-chat.theme");
  const theme = stored === "light" || stored === "dark" ? stored : "system";
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
} catch {}
`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
