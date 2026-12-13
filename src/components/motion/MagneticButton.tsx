"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { buttonVariants, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Насколько кнопка «притягивается» к курсору. */
  strength?: number;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  ariaLabel?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
}

/**
 * Кнопка с магнитным притяжением: смещается к курсору и упруго возвращается.
 * При prefers-reduced-motion остаётся обычная кнопка.
 */
export function MagneticButton({
  children,
  className,
  href,
  onClick,
  variant = "primary",
  size = "md",
  strength = 18,
  iconLeft,
  iconRight,
  fullWidth = false,
  ariaLabel,
  external = false,
  type = "button",
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const springConfig = { stiffness: 220, damping: 16, mass: 0.4 };
  const x = useSpring(0, springConfig);
  const y = useSpring(0, springConfig);

  const handleMove = (event: MouseEvent<HTMLElement>) => {
    if (reducedMotion || disabled) return;
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * strength * 2);
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * strength * 1.4);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const shared = {
    ref: ref as never,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    onClick,
    style: reducedMotion ? undefined : { x, y },
    whileTap: reducedMotion ? undefined : { scale: 0.97 },
    "aria-label": ariaLabel,
    className: cn(
      buttonVariants({ variant, size }),
      fullWidth && "w-full justify-center",
      className,
    ),
  };

  const content = (
    <>
      {iconLeft ? <span className="flex shrink-0 items-center">{iconLeft}</span> : null}
      <span className="relative z-10 min-w-0 break-words">{children}</span>
      {iconRight ? <span className="flex shrink-0 items-center">{iconRight}</span> : null}
    </>
  );

  if (href) {
    return (
      <motion.a
        {...shared}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer noopener" : undefined}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button {...shared} type={type} disabled={disabled}>
      {content}
    </motion.button>
  );
}
