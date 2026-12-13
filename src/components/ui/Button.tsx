import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost" | "glass";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--wm-accent)] text-night-950 shadow-[0_22px_60px_-26px_var(--wm-glow)] hover:-translate-y-0.5 hover:brightness-[1.08]",
  outline:
    "border border-[color-mix(in_oklab,var(--wm-ink)_22%,transparent)] text-[var(--wm-ink)] hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]",
  ghost: "text-[var(--wm-muted)] hover:text-[var(--wm-ink)]",
  glass:
    "glass text-[var(--wm-ink)] hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--wm-accent)_60%,transparent)]",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-xs gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-7 py-3.5 text-base gap-2.5",
};

/** Классы кнопки — нужны и примитиву, и магнитной обёртке. */
export function buttonVariants({
  variant = "primary",
  size = "md",
}: { variant?: ButtonVariant; size?: ButtonSize } = {}): string {
  return cn(
    "group relative inline-flex max-w-full items-center justify-center rounded-full font-medium tracking-[0.01em transition-all duration-300 select-none",
    /* На узких экранах (360px) подпись кнопки переносится и не вылезает за
       вьюпорт; nowrap возвращаем от sm, где места хватает. */
    "whitespace-normal break-words text-balance sm:whitespace-nowrap",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--wm-accent)]",
    "disabled:pointer-events-none disabled:opacity-40",
    VARIANTS[variant],
    SIZES[size],
  );
}

type BaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
};

type LinkProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type PlainProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

/** Кнопка-примитив: ссылка или кнопка, без анимации. */
export function Button(props: LinkProps | PlainProps) {
  const {
    variant,
    size,
    fullWidth = false,
    leading,
    trailing,
    children,
    className,
    href,
    ...rest
  } = props;

  const classes = cn(
    buttonVariants({ variant, size }),
    fullWidth && "w-full justify-center",
    className,
  );

  const content = (
    <>
      {leading ? <span className="flex shrink-0 items-center">{leading}</span> : null}
      <span className="min-w-0 break-words">{children}</span>
      {trailing ? <span className="flex shrink-0 items-center">{trailing}</span> : null}
    </>
  );

  if (href !== undefined) {
    const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a {...anchorRest} href={href} className={classes}>
        {content}
      </a>
    );
  }

  const buttonRest = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button {...buttonRest} className={classes} type={buttonRest.type ?? "button"}>
      {content}
    </button>
  );
}
