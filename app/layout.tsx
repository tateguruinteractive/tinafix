import type { Metadata } from 'next';
import { Sora, Manrope } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/AppProviders';

const sora = Sora({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-sora',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const SITE_TITLE =
  'Tinafix Electronics & Electricals — Electronics Repair Masvingo';
const SITE_DESCRIPTION =
  'Trusted electronics repair, solar installations, inverters, TVs, amplifiers, and inspected devices in Masvingo, Zimbabwe. Free assessment, free collection, home service, and international repairs.';

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: '%s | Tinafix Electronics & Electricals',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'electronics repair Masvingo',
    'TV repair Masvingo',
    'solar installation Masvingo',
    'inverter repair Zimbabwe',
    'amplifier repair Masvingo',
    'air conditioner repair Masvingo',
    'Tinafix Electronics',
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
    locale: 'en_ZW',
    siteName: 'Tinafix Electronics & Electricals',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_19.58.22_8cc10b51.jpeg',
    shortcut:
      '/assets/aistudio/WhatsApp_Image_2026-12-30_at_19.58.22_8cc10b51.jpeg',
    apple:
      '/assets/aistudio/WhatsApp_Image_2026-12-30_at_19.58.22_8cc10b51.jpeg',
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('tinafix-theme');var d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

const LOCAL_BUSINESS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Tinafix Electronics & Electricals',
  description: SITE_DESCRIPTION,
  telephone: '+263779506561',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'S Garage near Bakers Inn',
    addressLocality: 'Masvingo',
    addressCountry: 'ZW',
  },
  areaServed: ['Masvingo', 'Zimbabwe', 'International'],
  priceRange: 'Free quote',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(LOCAL_BUSINESS_JSONLD),
          }}
        />
      </head>
      <body
        className="min-h-screen bg-[#FFFFFF] text-[#0F1115] dark:bg-[#0B0D10] dark:text-[#F4F5F7] transition-colors duration-150"
        suppressHydrationWarning
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
