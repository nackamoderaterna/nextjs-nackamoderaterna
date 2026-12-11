import Header from "@/lib/components/shared/Header";
import { Breadcrumb } from "@/lib/components/shared/Breadcrumb";
import { BreadcrumbTitleProvider } from "@/lib/components/shared/BreadcrumbTitleContext";
import "../globals.css";
import { Footer } from "@/lib/components/shared/Footer";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  openGraph: { siteName, locale: "sv_SE", type: "website" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <head>
        {/* Sanity image CDN */}
        <link rel="preconnect" href="https://cdn.sanity.io" crossOrigin="" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Hoppa till innehåll
        </a>
        <BreadcrumbTitleProvider>
          <Header />
          <main id="main" tabIndex={-1} className="flex flex-col outline-none">
            <Breadcrumb />
            <div className="flex-1">{children}</div>
          </main>
          <Footer />
        </BreadcrumbTitleProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
