"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink, X } from "lucide-react";
import { useLockBodyScroll } from "@/lib/hooks/useLockBodyScroll";
import { onMetrikaLinkClick } from "@/lib/metrika";
import { cn } from "@/lib/utils";

/** Кадр Лайтбокса: фотография + подпись мира и пояснение к снимку. */
export interface LightboxPhoto {
  id: string;
  src: string;
  alt: string;
  /** Интринсик-размеры дают правильные пропорции без CLS при открытии. */
  width: number;
  height: number;
  caption?: string;
  meta?: string;
}

interface LightboxProps {
  photos: LightboxPhoto[];
  /** Просмотр открыт, когда id совпал с одним из кадров; null — закрыт. */
  activeId: string | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
  /**
   * Префикс layoutId: один на одну связку «миниатюра → кадр». Без него
   * просмотр открывается кросс-фейдом, а не общим переходом.
   */
  layoutNamespace?: string;
  /** Заголовок подборки: название мира или «Галерея». */
  title?: string;
  /** Внешняя ссылка на карточку комплекса (Яндекс.Карты). */
  href?: string;
  hrefLabel?: string;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Порог свайпа: раньше — случайные микрожесты пролистывали кадры. */
const SWIPE_THRESHOLD = 90;

/** Фокусные элементы оверлея — для трапа Tab-переключения. */
const FOCUSABLE_SELECTOR =
  "button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";

/** Кнопка-стрелка листания кадра. */
function NavControl({
  side,
  onClick,
}: {
  side: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "prev" ? "Предыдущий кадр" : "Следующий кадр"}
      className={cn(
        "glass z-10 flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--wm-ink)] transition-all duration-300 hover:border-[color-mix(in_oklab,var(--wm-accent)_60%,transparent)] hover:text-[var(--wm-accent)] active:scale-95 sm:size-13",
        side === "next" && "order-last",
      )}
    >
      {side === "prev" ? (
        <ArrowLeft className="size-5" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-5" aria-hidden="true" />
      )}
    </button>
  );
}

/**
 * Полноэкранный просмотр кадров: общий переход с миниатюрой (layoutId),
 * клавиши ←/→/Esc, свайпы, превью-лента и ссылка на карточку в картах.
 * Прокрутка страницы под оверлеем остановлена (useLockBodyScroll).
 */
export function Lightbox({
  photos,
  activeId,
  onClose,
  onNavigate,
  layoutNamespace,
  title = "Галерея «ТЕРЕМОК»",
  href,
  hrefLabel,
}: LightboxProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const total = photos.length;
  const index = activeId ? photos.findIndex((photo) => photo.id === activeId) : -1;
  const open = index >= 0 && index < total;
  const photo = open ? photos[index] : undefined;

  const goTo = useCallback((id: string) => onNavigate(id), [onNavigate]);

  const step = useCallback(
    (delta: number) => {
      if (total === 0 || index < 0) return;
      const target = photos[(((index + delta) % total) + total) % total];
      if (target) goTo(target.id);
    },
    [goTo, index, photos, total],
  );

  /* Свайп: кадр едет за пальцем, подсветка гаснет, край — листает. */
  const dragX = useMotionValue(0);
  const stageOpacity = useTransform(dragX, [-240, 0, 240], [0.55, 1, 0.55]);

  useLockBodyScroll(open);

  /* Escape и свайп закрывают лайтбокс внутри Lightbox — дорожный флаг на
     <html> снимаем здесь же, иначе нижняя панель звонка не вернётся. Флаг
     ставит Gallery перед открытием кадра; на SSR document отсутствует. */
  useEffect(() => {
    if (open || typeof document === "undefined") return;
    delete document.documentElement.dataset.lightbox;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        step(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        step(-1);
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (!firstEl || !lastEl) return;

      const active = document.activeElement;
      if (!focusable.includes(active as HTMLElement)) {
        event.preventDefault();
        firstEl.focus();
        return;
      }
      if (event.shiftKey && (active === firstEl || active === panel)) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && active === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, open, step]);

  /* Фокус заходит в диалог и возвращается на миниатюру при закрытии. */
  useEffect(() => {
    if (!open) return;

    const opener =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 260);

    return () => {
      window.clearTimeout(timer);
      opener?.focus();
    };
  }, [open]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x <= -SWIPE_THRESHOLD) step(1);
    else if (info.offset.x >= SWIPE_THRESHOLD) step(-1);
  };

  /**
   * Стрелки на кнопках и ссылках обрабатывает только этот обработчик: без
   * остановки всплытия сработал бы и оконный слушатель — кадр пролистнулся
   * бы дважды.
   */
  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const target = event.target;
    const isControl =
      target instanceof HTMLElement && ["BUTTON", "A"].includes(target.tagName);

    if (isControl && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.stopPropagation();
    }
  };
  return (
    <AnimatePresence>
      {open && photo ? (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title}: кадр ${index + 1} из ${total}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.4, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[200] bg-night-950/92 backdrop-blur-2xl"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть просмотр на весь экран"
            className="absolute inset-0 h-full w-full cursor-zoom-out"
            tabIndex={-1}
          />

          <div
            ref={panelRef}
            role="document"
            tabIndex={-1}
            onKeyDown={handlePanelKeyDown}
            className="relative flex h-full min-h-0 flex-col gap-4 px-4 pt-[calc(var(--header-height)+0.75rem)] pb-5 outline-none sm:gap-5 sm:px-6 lg:px-10"
          >
            <div className="flex shrink-0 items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-[0.64rem] font-semibold tracking-[0.3em] text-[var(--wm-muted)] uppercase">
                  {title}
                </span>
                <span className="max-w-3xl text-base leading-snug font-semibold text-[var(--wm-ink)] sm:text-lg">
                  {photo.caption ?? photo.alt}
                </span>
                <span
                  aria-live="polite"
                  className="num flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--wm-muted)]"
                >
                  <span className="text-[var(--wm-accent)]">
                    {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                  {photo.meta ? <span>{photo.meta}</span> : null}
                  <span className="hidden sm:inline">
                    {reducedMotion
                      ? "клавиши ← → , Esc — закрыть"
                      : "свайп или ← → , Esc — закрыть"}
                  </span>
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {href ? (
                  <a
                    href={href}
                    onClick={() => onMetrikaLinkClick("click_map")}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="glass hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm text-[var(--wm-ink)] transition-colors hover:border-[color-mix(in_oklab,var(--wm-accent)_60%,transparent)] hover:text-[var(--wm-accent)] sm:inline-flex"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {hrefLabel ?? "Карточка комплекса"}
                  </a>
                ) : null}

                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть просмотр"
                  className="glass flex size-11 items-center justify-center rounded-full text-[var(--wm-ink)] transition-colors hover:border-[color-mix(in_oklab,var(--wm-accent)_60%,transparent)] hover:text-[var(--wm-accent)]"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center gap-2 sm:gap-4">
              <NavControl side="prev" onClick={() => step(-1)} />

              <motion.figure
                key={photo.id}
                layoutId={layoutNamespace ? `${layoutNamespace}-${photo.id}` : undefined}
                drag={reducedMotion ? false : "x"}
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.16}
                dragTransition={{ bounceStiffness: 480, bounceDamping: 34 }}
                onDragEnd={handleDragEnd}
                style={{ x: dragX, opacity: stageOpacity }}
                className="relative flex h-full min-h-0 flex-1 items-center justify-center"
              >
                {layoutNamespace ? (
                  <motion.span
                    layoutId={`${layoutNamespace}-frame-${photo.id}`}
                    className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)]"
                  />
                ) : null}

                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 86vw, 74vw"
                  className="max-h-full max-w-full rounded-[1.75rem] object-contain shadow-[0_70px_160px_-50px_rgba(0,0,0,0.95)]"
                />
              </motion.figure>

              <NavControl side="next" onClick={() => step(1)} />
            </div>

            <div
              data-lenis-prevent
              className="no-scrollbar flex shrink-0 items-center justify-start gap-2 overflow-x-auto sm:justify-center"
            >
              {photos.map((item, thumbIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(item.id)}
                  aria-label={`Показать кадр ${thumbIndex + 1}: ${item.alt}`}
                  className={cn(
                    "group relative h-14 w-20 shrink-0 overflow-hidden rounded-xl transition-all duration-300 sm:h-20 sm:w-30",
                    thumbIndex === index
                      ? "opacity-100 ring-2 ring-[var(--wm-accent)]"
                      : "opacity-40 hover:opacity-90",
                  )}
                >
                  <Image
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    sizes="128px"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

