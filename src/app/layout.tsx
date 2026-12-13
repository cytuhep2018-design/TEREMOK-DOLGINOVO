import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { CursorGlow } from "@/components/layout/CursorGlow";
import { Header } from "@/components/layout/Header";
import { NoiseOverlay } from "@/components/layout/NoiseOverlay";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { OrderProvider } from "@/components/sections/OrderModal";
import { BAKERY, MARQUEE_WORDS } from "@/data/teremok";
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

/* В OG-превью идёт витрина с выпечкой: самый «вкусный» кадр, он же фон первого экрана. */
const showcase = BAKERY.hero;

/**
 * Год и месяц для дат в разметке: new Date() в рендере Next считают
 * нестабильным значением prerender, поэтому дату фиксирует сервер — на
 * output: "export" вся страница пререндерится один раз на билде, и значение
 * остаётся постоянным для всего деплоя. На статус работы она не влияет —
 * сезон считают часы браузера, а в JSON-LD оба режима лежат полными границами
 * периода, и поисковик сам берёт тот интервал, который действует сегодня.
 *
 * «use cache» + cacheLife здесь убраны: они требуют cacheComponents, который
 * несовместим со статическим экспортом (см. next.config.ts).
 */
function buildDateAnchor(): { year: number; month: number } {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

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
    default: `${BAKERY.name} — ${BAKERY.tagline} в Долгиново`,
    template: `%s · ${BAKERY.name}`,
  },
  description: BAKERY.description,
  applicationName: BAKERY.name,
  authors: [{ name: BAKERY.legalName }],
  creator: BAKERY.legalName,
  keywords: [...MARQUEE_WORDS, BAKERY.shortAddress],
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    locale: "ru_BY",
    url: absoluteUrl("/"),
    siteName: `${BAKERY.name} — пекарня и кондитерская в Долгиново`,
    title: `${BAKERY.name} — ${BAKERY.tagline}`,
    description: BAKERY.description,
    images: [
      {
        url: absoluteUrl(showcase.src),
        width: showcase.width,
        height: showcase.height,
        alt: showcase.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BAKERY.name} — ${BAKERY.tagline}`,
    description: BAKERY.description,
    images: [absoluteUrl(showcase.src)],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { year, month } = buildDateAnchor();

  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full max-w-full flex-col overflow-x-clip bg-[var(--wm-bg)] text-[var(--wm-ink)]">
        <LenisProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--wm-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-night-950"
          >
            К основному содержимому
          </a>

          <ScrollProgress />
          <NoiseOverlay />
          <CursorGlow />

          {/* Провайдер заявки держит модалку в конце DOM: так она лежит поверх
              всех экранов, а шапка и секции видят useOrder(). */}
          <OrderProvider>
            <Header />
            {children}
          </OrderProvider>

          <script
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: localBusinessJsonLd(year, month) }}
          />
        </LenisProvider>
      </body>
    </html>
  );
}
