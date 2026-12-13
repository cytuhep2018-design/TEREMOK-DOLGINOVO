import type { ReactNode } from "react";
import { Kicker } from "@/components/ui/Kicker";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  kicker?: string;
  kickerIndex?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
  /** Правый слот: ссылки, кнопки, телефон. */
  aside?: ReactNode;
  as?: "h2" | "h3";
}

/** Заголовок секции: надстрочник + крупный заголовок + пояснение. */
export function SectionHeading({
  kicker,
  kickerIndex,
  title,
  description,
  align = "left",
  className,
  titleClassName,
  aside,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" && "items-center text-center",
        aside && "lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-5", align === "center" && "items-center")}>
        {kicker ? <Kicker index={kickerIndex}>{kicker}</Kicker> : null}
        <Tag
          className={cn(
            "max-w-3xl min-w-0 text-[1.75rem] leading-[1.08] font-extrabold break-words hyphens-auto sm:text-4xl lg:text-5xl",
            titleClassName,
          )}
        >
          {title}
        </Tag>
        {description ? (
          <p className="max-w-xl text-base leading-relaxed text-[var(--wm-muted)]">
            {description}
          </p>
        ) : null}
      </div>

      {aside ? <div className="flex shrink-0 flex-wrap items-center gap-3">{aside}</div> : null}
    </div>
  );
}
