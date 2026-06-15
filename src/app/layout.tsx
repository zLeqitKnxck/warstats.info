import type { Metadata, Viewport } from "next";

import "@/app/globals.css";
import { ConsentBanner } from "@/components/consent-banner";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileBottomNav } from "@/components/site/mobile-bottom-nav";
import { siteConfig } from "@/lib/site";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} - Player, Deck and Clan War Stats`,
    template: `%s | ${siteConfig.name}`
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} - Premium Gaming Analytics`,
    description: siteConfig.description,
    images: [siteConfig.ogImage]
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} - Player and Clan War Analytics`,
    description: siteConfig.description,
    images: [siteConfig.ogImage]
  },
  alternates: {
    canonical: siteConfig.url
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050507",
  colorScheme: "dark"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen pb-16 antialiased lg:pb-0">
        <Header />
        <main>{children}</main>
        <Footer />
        <MobileBottomNav />
        <ConsentBanner />
        <SpeedInsights />
      </body>
    </html>
  );
}
