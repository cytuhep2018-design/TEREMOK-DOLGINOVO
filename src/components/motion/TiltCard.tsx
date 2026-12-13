"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Максимальный угол наклона, градусы. */
  intensity?: number;
  /** Блик, следующий за курсором. */
  glare?: boolean;
}

/**
 * 3D-наклон карточки по курсору + блик. Внутренние слои с
 * [data-tilt-layer="front"] выпрыгивают вперёд по оси Z.
 *
 * На тач-устройствах наклон выключается полностью: там нет курсора, а
 * pointermove от пальца при скролле лишь нагружает композитор — на 360px
 * это заметно роняет плавность прокрутки. Проверка «(hover: hover) and
 * (pointer: fine)» та же, что в CursorGlow и useMouseParallax.
 */
export function TiltCard({
  children,
  className,
  intensity = 8,
  glare = true,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCoarsePointer(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  /* Наклон живёт только на мыши: тач и reduced-motion получают плоскую карточку. */
  const tiltEnabled = !reducedMotion && !coarsePointer;

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(pointerY, [0, 1], [intensity, -intensity]), {
    stiffness: 160,
    damping: 18,
    mass: 0.5,
  });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-intensity, intensity]), {
    stiffness: 160,
    damping: 18,
    mass: 0.5,
  });

  const glareX = useTransform(pointerX, [0, 1], ["8%", "92%"]);
  const glareY = useTransform(pointerY, [0, 1], ["8%", "92%"]);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.16), transparent 55%)`;

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled) return;
    const element = cardRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        rotateX: tiltEnabled ? rotateX : 0,
        rotateY: tiltEnabled ? rotateY : 0,
        transformPerspective: tiltEnabled ? 1100 : undefined,
      }}
      className={cn(
        "group relative will-change-transform",
        tiltEnabled && "[transform-style:preserve-3d]",
        className,
      )}
    >
      {children}

      {glare && tiltEnabled ? (
        <motion.span
          aria-hidden="true"
          style={{ background: glareBackground }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      ) : null}
    </motion.div>
  );
}
