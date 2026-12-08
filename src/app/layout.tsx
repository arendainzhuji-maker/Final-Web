import type { Metadata, Viewport } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import Script from "next/script";
import { site } from "@/lib/config";
import "./globals.css";

const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Direct Mail Marketing Edmonton & Calgary | Last Stop Mail",
    template: "%s | Last Stop Mail",
  },
  description:
    "Edmonton-based Last Stop Mail helps Alberta businesses reach local households through direct mail, graphic design, professional printing, Canada Post Neighbourhood Mail, and door-to-door delivery.",
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    locale: "en_CA",
    type: "website",
    images: ["/images/logo.png"],
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  icons: {
    icon: [{ url: "/images/logo-mark.svg", type: "image/svg+xml" }, { url: "/images/logo.png" }],
    apple: "/images/apple-touch-icon.png",
  },
  category: "marketing",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const analyticsId = (process.env.NEXT_PUBLIC_GA_ID || "").replace(/[^A-Za-z0-9-]/g, "");
  return (
    <html lang="en-CA" className={`${sourceSans.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased">
        <div className="site-mesh" aria-hidden="true" />
        <div className="site-grain" aria-hidden="true" />
        {analyticsId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${analyticsId}');`}
            </Script>
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
