import { Sparkles } from "lucide-react";
import { ICONS } from "@/lib/icons";
import type { IconName } from "@/types/teremok";

interface IconProps {
  /** Имя иконки из данных (см. src/types/teremok.ts → IconName). */
  name: IconName;
  className?: string;
  /** Толщина штриха Lucide; по умолчанию 2. */
  strokeWidth?: number;
}

/**
 * Иконка по имени из данных. Реестр lucide читается один раз здесь, поэтому
 * тег в JSX всегда статический (<Icon …/>), а не компонент, собранный прямо
 * во время рендера — иначе каждый перерисованный экран сбрасывал бы состояние
 * иконок (правило react-hooks/static-components).
 *
 * Иконки у нас декоративные: рядом всегда есть текст, поэтому aria-hidden.
 */
export function Icon({ name, className, strokeWidth }: IconProps) {
  const Glyph = ICONS[name] ?? Sparkles;

  return <Glyph className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
