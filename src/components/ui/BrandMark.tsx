import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  /** Показывать текстовую марку «ТЕРЕМОК» рядом со знаком. */
  withWordmark?: boolean;
  subtitle?: string;
}

/**
 * Марка «Т» — терем-окошко: силуэт терема с теремной крышей,
 * внутри — letterform «Т», сверху светящееся окно.
 */
export function BrandMark({
  className,
  withWordmark = true,
  subtitle,
}: BrandMarkProps) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span className="relative flex size-10 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-[var(--wm-accent-soft)] blur-md"
        />
        <svg
          viewBox="0 0 32 32"
          className="relative size-9 text-[var(--wm-accent)]"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            d="M16 2.6 28.2 12.4V26.6a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2V12.4L16 2.6Z"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <path d="M9.4 15.4h13.2M16 15.4V26" strokeWidth="2.4" />
          <circle cx="16" cy="9.4" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </span>

      {withWordmark ? (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-[0.16em] text-[var(--wm-ink)]">
            ТЕРЕМОК
          </span>
          {subtitle ? (
            <span className="mt-1 text-[0.62rem] tracking-[0.2em] text-[var(--wm-muted)] uppercase">
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
