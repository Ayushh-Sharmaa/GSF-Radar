import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces, JetBrains_Mono, Caveat } from "next/font/google";
import "./globals.css";
import { DesignStyleProvider } from "@/components/providers/DesignStyleProvider";
import { OpportunitiesProvider } from "@/components/providers/OpportunitiesProvider";
import { ToastProvider } from "@/components/common/Toast";
import { ClerkProvider } from "@clerk/nextjs";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CursorDot } from "@/components/ui/CursorDot";
import { SmoothRouteLoader } from "@/components/ui/MotionPrimitives";
import { StyleStudioDrawer } from "@/components/ui/StyleStudioDrawer";
import { siteConfig } from "@/config/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: siteConfig.authors,
  creator: siteConfig.name,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [{ url: siteConfig.ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/logo-v2.png",
    shortcut: "/favicon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-style="editorial">
      <body
        className={`${jakarta.variable} ${fraunces.variable} ${jetbrains.variable} ${caveat.variable} font-sans antialiased bg-[#F3EEE3] text-[#111111]`}
      >
        <ClerkProvider>
          <DesignStyleProvider>
            <ToastProvider>
              <OpportunitiesProvider>
                <SmoothRouteLoader />
                <CursorDot />
                <Navbar />
                <main className="min-h-[80dvh]">{children}</main>
                <Footer />
                <StyleStudioDrawer />
              </OpportunitiesProvider>
            </ToastProvider>
          </DesignStyleProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
