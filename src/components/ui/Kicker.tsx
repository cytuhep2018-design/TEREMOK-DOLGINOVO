import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface KickerProps {
  children: ReactNode;
  className?: string;
  /** Номер секции/мира, выводится моноширинно перед подписью. */
  index?: string;
  /** Линия-разделитель слева. */
  line?: boolean;
}

/** Надстрочник раздела: маленькая пропись с трекингом. */
export function Kicker({ children, className, index, line = true }: KickerProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.3em] text-[var(--wm-muted)] uppercase",
        className,
      )}
    >
      {line ? (
        <span
          aria-hidden="true"
          className="h-px w-9 bg-gradient-to-r from-transparent to-[var(--wm-accent)]"
        />
      ) : null}
      {index ? <span className="num text-[var(--wm-accent)]">{index}</span> : null}
      <span>{children}</span>
    </span>
  );
}
