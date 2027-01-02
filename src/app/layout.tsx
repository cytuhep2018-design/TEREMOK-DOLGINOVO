import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { CursorGlow } from "@/components/layout/CursorGlow";
import { Header } from "@/components/layout/Header";
import { NoiseOverlay } from "@/components/layout/NoiseOverlay";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { StickyMobileBar } from "@/components/layout/StickyMobileBar";
import { EngagementTracker } from "@/components/motion/EngagementTracker";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { OrderProvider } from "@/components/sections/OrderModal";
import {
  AREA_SERVED,
  BAKERY,
  FAQ,
  MARQUEE_WORDS,
  MEDIA_ALL_URLS,
  MEDIA_ARTICLES,
} from "@/data/teremok";
import { SITE_URL, absoluteUrl } from "@/lib/base-path";
import { faqPageJsonLd, localBusinessJsonLd } from "@/lib/jsonld";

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
    default: `${BAKERY.name} — ${BAKERY.tagline} в Долгиново · Вилейский район`,
    template: `%s · ${BAKERY.name}`,
  },
  description: BAKERY.description,
  applicationName: BAKERY.name,
  authors: [{ name: BAKERY.legalName }],
  creator: BAKERY.legalName,
  keywords: [
    ...MARQUEE_WORDS,
    BAKERY.shortAddress,
    ...AREA_SERVED,
    "пекарня Долгиново",
    "свежий хлеб Вилейский район",
    "торт на заказ Вилейка",
    "каравай Минская область",
    "свежий хлеб трасса Р58",
  ],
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
          {/* Цель «глубокий визит»: 30 секунд на странице либо прокрутка до
              блока «Как добраться» — трекер ничего не рисует. */}
          <EngagementTracker />
          <NoiseOverlay />
          <CursorGlow />

          {/* Провайдер заявки держит модалку в конце DOM: так она лежит поверх
              всех экранов, а шапка и секции видят useOrder(). */}
          <OrderProvider>
            <Header />
            {children}
            {/* Компактная нижняя панель звонка: только мобильный, прячется над
                подвалом — реквизиты ООО «ГРЕС-плюс» остаются открытыми. */}
            <StickyMobileBar />
          </OrderProvider>

          {/* Счётчик Яндекс Метрики (id 115727556): подгружается после того, как
              страница стала интерактивной — не блокирует отрисовку первого экрана. */}
          <Script id="yandex-metrika" strategy="afterInteractive">
            {`
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115727556', 'ym');

    ym(115727556, 'init', {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true
    });
  `}
          </Script>
          <noscript>
            <div>
              <img
                src="https://mc.yandex.ru/watch/115727556"
                style={{ position: "absolute", left: "-9999px" }}
                alt=""
              />
            </div>
          </noscript>

          <script
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: localBusinessJsonLd(year, month, {
                areaServed: AREA_SERVED,
                mediaArticles: MEDIA_ARTICLES,
                mediaAllUrls: MEDIA_ALL_URLS,
              }),
            }}
          />
          {/* FAQPage разметка: вопросы и ответы те же, что рисует секция FAQ. */}
          <script
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: faqPageJsonLd(FAQ) }}
          />
        </LenisProvider>
      </body>
    </html>
  );
}
