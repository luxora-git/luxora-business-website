import type { Metadata } from "next";
import './globals.css';
import './v4-extracted.css';
import { ConsultationModalProvider } from '@/components/v4/modal';
import { LightboxProvider } from '@/components/v4/lightbox';
import JsonLd from '@/components/seo/JsonLd';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import MetaPixel from '@/components/analytics/MetaPixel';
import AttributionTracker from '@/components/analytics/AttributionTracker';
import FloatingWhatsApp from '@/components/v4/common/FloatingWhatsApp';
import HydrationMarker from '@/components/HydrationMarker';
import { organizationSchema, websiteSchema } from '@/lib/seo/schema';
import {
  SITE_ORIGIN,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_LANG,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
} from '@/lib/seo/siteConfig';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: 'Luxora — Interior Designers in Jaipur',
    template: '%s | Luxora',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    title: 'Luxora — Interior Designers in Jaipur',
    description: SITE_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Luxora — Interior Designers in Jaipur',
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={SITE_LANG} className="scroll-smooth">
      <body className="font-inter bg-luxora-cream text-luxora-charcoal">
        <GoogleAnalytics />
        <MetaPixel />
        <AttributionTracker />
        <HydrationMarker />
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <ConsultationModalProvider>
          <LightboxProvider>
            <main className="min-h-screen">
              {children}
            </main>
            <FloatingWhatsApp />
          </LightboxProvider>
        </ConsultationModalProvider>
      </body>
    </html>
  );
}