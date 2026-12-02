import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { CursorGlow } from "@/components/layout/CursorGlow";
import { Header } from "@/components/layout/Header";
import { NoiseOverlay } from "@/components/layout/NoiseOverlay";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { WorldSpy, WorldThemeProvider } from "@/components/motion/WorldThemeProvider";
import { BookingProvider } from "@/components/sections/BookingModal";
import { COMPLEX, MARQUEE_WORDS } from "@/data/teremok";
import { SITE_URL, absoluteUrl } from "@/lib/base-path";
import { localBusinessJsonLd } from "@/lib/jsonld";

/* Дисплейный Unbounded, текстовый Manrope, акцентный Cormorant — все с кириллицей. */
const unbounded = Unbounded({
  subsets: ["cyrillic", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-unbounded",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["cyrillic", "latin"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const facade = COMPLEX.facade[0];

/*
 * metadataBase — адрес опубликованного сайта (GitHub Pages в подпапке
 * репозитория). Next резолвит относительные пути metadata только относительно
 * metadataBase и про basePath ничего не знает, поэтому канонический URL и
 * OG-превью собираем через absoluteUrl()/withBasePath() сами: иначе превью и
 * canonical указывали бы в корень домена вместо /TEREMOK-DOLGINOVO/.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${COMPLEX.name} — ${COMPLEX.tagline} в Долгиново`,
    template: `%s · ${COMPLEX.name}`,
  },
  description: COMPLEX.description,
  applicationName: COMPLEX.name,
  authors: [{ name: COMPLEX.legalName }],
  creator: COMPLEX.legalName,
  keywords: [...MARQUEE_WORDS, COMPLEX.shortAddress],
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    locale: "ru_BY",
    url: absoluteUrl("/"),
    siteName: COMPLEX.name,
    title: `${COMPLEX.name} — ${COMPLEX.tagline}`,
    description: COMPLEX.description,
    images: [
      {
        url: absoluteUrl(facade.src),
        width: facade.width,
        height: facade.height,
        alt: facade.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${COMPLEX.name} — ${COMPLEX.tagline}`,
    description: COMPLEX.description,
    images: [absoluteUrl(facade.src)],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col overflow-x-clip bg-[var(--wm-bg)] text-[var(--wm-ink)]">
        <LenisProvider>
          <WorldThemeProvider>
            <WorldSpy />

            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--wm-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-night-950"
            >
              К основному содержимому
            </a>

            <ScrollProgress />
            <NoiseOverlay />
            <CursorGlow />

            {/* Провайдер заявки держит модалку последней в DOM: так она лежит
                поверх всех экранов, а шапка и секции видят useBooking(). */}
            <BookingProvider>
              <Header />
              {children}
            </BookingProvider>

            <script
              type="application/ld+json"
              suppressHydrationWarning
              dangerouslySetInnerHTML={{ __html: localBusinessJsonLd() }}
            />
          </WorldThemeProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
