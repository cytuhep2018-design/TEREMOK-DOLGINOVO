"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * СХЕМА ПРОЕЗДА — интерактивный план участка «Теремка»
 * ══════════════════════════════════════════════════════════════════════════
 * Планами правит геометрия, а не фото: SVG рисуется переменными активного мира
 * (--wm-*), поэтому схема перекрашивается вместе со страницей. Метки миров —
 * обычные кнопки поверх сцены: наведение подсвечивает корпус, клик делает этот
 * мир активным (WorldThemeProvider) и катит к его карточке.
 *
 * Схема условна: реальные пропорции участка мы не выдумываем, а честный
 * маршрут до двери отдают кнопки Яндекс.Карт и Google Maps.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Parallax } from "@/components/motion/Parallax";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { COMPLEX, DIRECTIONS, SECTION_COPY } from "@/data/teremok";
import { cn, toPercent } from "@/lib/utils";
import type { DirectionId } from "@/types/teremok";

/** Размер сцены схемы: все координаты — в этих единицах. */
const VIEW = { width: 640, height: 400 } as const;

/** Прямоугольник корпуса мира на плане. */
interface Zone {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Геометрия корпуса каждого мира. Это не рекламные данные, а чертёж:
 * правится здесь, вместе с формой SVG.
 */
const ZONES: Record<DirectionId, Zone> = {
  bakery: { x: 104, y: 186, width: 110, height: 64 },
  hardware: { x: 104, y: 116, width: 96, height: 54 },
  grocery: { x: 232, y: 132, width: 116, height: 62 },
  bar: { x: 420, y: 118, width: 132, height: 64 },
  banquet: { x: 404, y: 206, width: 148, height: 70 },
};

/** Пикет главного входа: у него бьёт пульсирующее кольцо GPS-точки. */
const ENTRANCE = { x: 300, y: 286 } as const;

/** Центр зоны в процентах — по ним поверх SVG становятся HTML-метки. */
function markerPoint(zone: Zone): { left: string; top: string } {
  return {
    left: toPercent((zone.x + zone.width / 2) / VIEW.width),
    top: toPercent((zone.y + zone.height / 2) / VIEW.height),
  };
}

const MARKER_POINTS = Object.fromEntries(
  DIRECTIONS.map((direction) => [direction.id, markerPoint(ZONES[direction.id])]),
) as Record<DirectionId, { left: string; top: string }>;

/** Заезд: от улицы Советской через двор к главному входу. */
const ROUTE_PATH = "M 208 342 C 252 331, 284 318, 297 293";

/** Подпись улицы: два конца одной дороги, читается с любой стороны. */
const ROAD_PATH = "M -24 360 C 150 344, 330 322, 664 296";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Схема участка с метками пяти миров, пуласом GPS-точки у входа и кнопками
 * маршрута в Яндекс.Картах и Google Maps.
 */
export function StylizedMap() {
  const meta = SECTION_COPY.location;
  const reducedMotion = useReducedMotion() ?? false;
  const { setActiveWorld, activeWorld } = useWorld();
  const { scrollToId } = useScrollTo();

  const [hovered, setHovered] = useState<DirectionId | null>(null);

  const openWorld = (id: DirectionId) => {
    setActiveWorld(id);
    const anchor = DIRECTIONS.find((direction) => direction.id === id)?.anchor;
    if (anchor) scrollToId(anchor);
  };

  return (
    <GlassPanel flat radius="2xl" glowEdge className="flex h-full flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
          <Icon name="map-pin" className="size-4 text-[var(--wm-accent)]" />
          {meta.mapLabel}
        </span>
        <span className="num text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase">
          {COMPLEX.shortAddress}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DIRECTIONS.map((direction) => {
          const highlighted = activeWorld === direction.id || hovered === direction.id;

          return (
            <button
              key={direction.id}
              type="button"
              onClick={() => openWorld(direction.id)}
              onMouseEnter={() => setHovered(direction.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(direction.id)}
              onBlur={() => setHovered(null)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-medium transition-colors duration-300",
                highlighted
                  ? "border-[color-mix(in_oklab,var(--wm-accent)_42%,transparent)] bg-[color-mix(in_oklab,var(--wm-accent)_12%,transparent)] text-[var(--wm-ink)]"
                  : "border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] text-[var(--wm-muted)] hover:text-[var(--wm-ink)]",
              )}
            >
              <span className="flex" style={{ color: direction.palette.accent }}>
                <Icon name={direction.icon} className="size-3.5" />
              </span>
              {direction.shortName}
            </button>
          );
        })}
      </div>

      <Parallax y={16}>
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] bg-[color-mix(in_oklab,var(--wm-ink)_4%,transparent)]">
          <svg
            viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
            role="img"
            aria-label={meta.mapHint}
          >
            <defs>
              <pattern
                id="teremok-hatch"
                width="9"
                height="9"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="9"
                  stroke="var(--wm-ink)"
                  strokeOpacity="0.16"
                  strokeWidth="1.3"
                />
              </pattern>
              <marker
                id="teremok-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--wm-accent)" />
              </marker>
            </defs>

            {/* Зелёный пояс по кромке участка: чистая декорация, без подписей. */}
            <g stroke="var(--wm-ink)" strokeOpacity="0.12" fill="var(--wm-ink)" fillOpacity="0.05">
              <circle cx="46" cy="52" r="19" />
              <circle cx="84" cy="30" r="12" />
              <circle cx="22" cy="98" r="13" />
              <circle cx="630" cy="74" r="18" />
              <circle cx="598" cy="40" r="11" />
              <circle cx="628" cy="132" r="13" />
              <circle cx="616" cy="344" r="15" />
              <circle cx="26" cy="296" r="13" />
            </g>

            {/* Улица Советская: проезд через весь кадр и подпись с двух сторон. */}
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="var(--wm-ink)"
              strokeOpacity="0.13"
              strokeWidth="30"
            />
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="var(--wm-ink)"
              strokeOpacity="0.3"
              strokeWidth="1.2"
              strokeDasharray="12 14"
            />
            <text
              transform="translate(118 342) rotate(-6)"
              fontSize="11"
              letterSpacing="2.4"
              fill="var(--wm-ink)"
              fillOpacity="0.5"
            >
              УЛ. СОВЕТСКАЯ
            </text>
            <text
              transform="translate(452 302) rotate(-5)"
              fontSize="11"
              letterSpacing="2.4"
              fill="var(--wm-ink)"
              fillOpacity="0.5"
            >
              УЛ. СОВЕТСКАЯ
            </text>

            {/* Двор и парковка: проезд от улицы к главному входу. */}
            <rect
              x="104"
              y="266"
              width="140"
              height="40"
              rx="8"
              fill="url(#teremok-hatch)"
              stroke="var(--wm-ink)"
              strokeOpacity="0.16"
            />
            <text
              x="110"
              y="258"
              fontSize="9.5"
              letterSpacing="1.6"
              fill="var(--wm-ink)"
              fillOpacity="0.42"
            >
              {meta.parkingLabel.toUpperCase()}
            </text>

            {/* Граница участка — пунктир по периметру владений «Теремка». */}
            <rect
              x="88"
              y="104"
              width="480"
              height="208"
              rx="18"
              fill="none"
              stroke="var(--wm-accent)"
              strokeOpacity="0.45"
              strokeWidth="1.3"
              strokeDasharray="11 13"
            />
            <path
              d="M 300 312 L 300 288"
              fill="none"
              stroke="var(--wm-ink)"
              strokeOpacity="0.14"
              strokeWidth="12"
            />

            {/* Пять корпусов: каждый закрашен акцентом своего мира. */}
            {DIRECTIONS.map((direction) => {
              const zone = ZONES[direction.id];
              const highlighted = activeWorld === direction.id || hovered === direction.id;

              return (
                <g
                  key={direction.id}
                  className="transition-opacity duration-500"
                  opacity={highlighted ? 1 : 0.66}
                >
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    rx="10"
                    fill={direction.palette.accent}
                    fillOpacity={highlighted ? 0.32 : 0.14}
                    stroke={direction.palette.accent}
                    strokeOpacity={highlighted ? 0.95 : 0.5}
                    strokeWidth="1.4"
                    className="transition-all duration-500"
                  />
                  <text
                    x={zone.x + 10}
                    y={zone.y + zone.height - 11}
                    fontSize="9.5"
                    letterSpacing="1.5"
                    fill={direction.palette.accent}
                    fillOpacity={highlighted ? 1 : 0.72}
                  >
                    {direction.shortName.toUpperCase()}
                  </text>
                </g>
              );
            })}

            {/* Заезд к главному входу: линия живёт только при появлении схемы. */}
            <motion.path
              d={ROUTE_PATH}
              fill="none"
              stroke="var(--wm-accent)"
              strokeWidth="2.4"
              strokeLinecap="round"
              markerEnd="url(#teremok-arrow)"
              initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
              whileInView={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.6, ease: EASE_OUT_EXPO }}
            />

            {/* Компас и масштаб — как на настоящем плане. */}
            <g transform="translate(560 46)" opacity="0.75">
              <circle r="16" fill="none" stroke="var(--wm-ink)" strokeOpacity="0.2" />
              <path d="M 0 -10 L 4 7 L 0 3 L -4 7 Z" fill="var(--wm-accent)" />
              <text
                y="-20"
                textAnchor="middle"
                fontSize="9"
                letterSpacing="1"
                fill="var(--wm-ink)"
                fillOpacity="0.6"
              >
                С
              </text>
            </g>
            <g transform="translate(238 374)">
              <path d="M 0 0 H 64" stroke="var(--wm-ink)" strokeOpacity="0.38" strokeWidth="1.3" />
              <path
                d="M 0 -4 V 4 M 64 -4 V 4"
                stroke="var(--wm-ink)"
                strokeOpacity="0.38"
                strokeWidth="1.3"
              />
              <text x="72" y="4" fontSize="10" className="num" fill="var(--wm-ink)" fillOpacity="0.45">
                ≈ 100 м
              </text>
            </g>
          </svg>

          {/* Метки миров: обычные кнопки, чтобы работало и с клавиатуры. */}
          {DIRECTIONS.map((direction) => {
            const point = MARKER_POINTS[direction.id];
            const highlighted = activeWorld === direction.id || hovered === direction.id;

            return (
              <button
                key={direction.id}
                type="button"
                onClick={() => openWorld(direction.id)}
                onMouseEnter={() => setHovered(direction.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(direction.id)}
                onBlur={() => setHovered(null)}
                style={{ left: point.left, top: point.top }}
                aria-label={`${direction.name} — ${meta.markerAriaLabel}`}
                className="group/marker absolute z-20 -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 group-hover/marker:scale-110 group-focus-visible/marker:ring-2 group-focus-visible/marker:ring-[var(--wm-accent)]",
                    highlighted
                      ? "border-[var(--wm-accent)] bg-[var(--wm-accent)] text-[var(--wm-on-accent)] shadow-[0_0_24px_color-mix(in_oklab,var(--wm-accent)_45%,transparent)]"
                      : "border-[color-mix(in_oklab,var(--wm-ink)_26%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface-2)_80%,transparent)]",
                  )}
                  style={highlighted ? undefined : { color: direction.palette.accent }}
                >
                  <Icon name={direction.icon} className="size-4" />
                </span>
                <span
                  className={cn(
                    "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 w-max max-w-[14rem] -translate-x-1/2 rounded-xl border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface-2)_92%,transparent)] px-3 py-2 text-left opacity-0 shadow-xl backdrop-blur-xl transition-opacity duration-200",
                    highlighted && "opacity-100",
                  )}
                >
                  <span className="block text-xs font-semibold text-[var(--wm-ink)]">
                    {direction.shortName}
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] leading-snug text-[var(--wm-muted)]">
                    {direction.tagline}
                  </span>
                  <span className="mt-1 block text-[0.62rem] text-[var(--wm-accent)]">
                    {meta.markerAriaLabel}
                  </span>
                </span>
              </button>
            );
          })}

          {/* Пикет GPS-точки у главного входа. */}
          <div
            aria-hidden
            style={{
              left: toPercent(ENTRANCE.x / VIEW.width),
              top: toPercent(ENTRANCE.y / VIEW.height),
            }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <span className="relative flex size-4 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[var(--wm-accent)]" />
              <span className="absolute -inset-3 animate-ping rounded-full border border-[var(--wm-accent)] opacity-40" />
              <span className="absolute -inset-6 rounded-full border border-[var(--wm-accent)] opacity-20" />
            </span>
            <span className="absolute top-[calc(100%+26px)] left-1/2 -translate-x-1/2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface-2)_88%,transparent)] px-2.5 py-1 text-[0.6rem] tracking-[0.14em] whitespace-nowrap text-[var(--wm-ink)] uppercase backdrop-blur-md">
              {meta.entranceLabel}
            </span>
          </div>
        </div>
      </Parallax>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-sm text-[0.68rem] leading-relaxed text-[var(--wm-muted)]">
          {meta.mapDisclaimer}
        </p>
        <div className="flex flex-wrap gap-2">
          {COMPLEX.routes.map((route, index) => (
            <MagneticButton
              key={route.provider}
              href={route.href}
              external
              size="sm"
              variant={index === 0 ? "primary" : "outline"}
              iconLeft={<Icon name="navigation" className="size-3.5" />}
              iconRight={<ArrowUpRight className="size-3.5" aria-hidden="true" />}
            >
              {route.label}
            </MagneticButton>
          ))}
        </div>
      </div>
    </GlassPanel>
  );
}



