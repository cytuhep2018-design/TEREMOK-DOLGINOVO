"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DirectionId } from "@/types/teremok";

interface WorldController {
  /** Активный «мир»; null — brand-палитра ТЕРЕМОК. */
  activeWorld: DirectionId | null;
  setActiveWorld: (id: DirectionId | null) => void;
}

const WorldContext = createContext<WorldController>({
  activeWorld: null,
  setActiveWorld: () => undefined,
});

export function useWorld(): WorldController {
  return useContext(WorldContext);
}

/**
 * Держит активное направление и перекладывает его в data-world на <html>.
 * Палитра перетекает благодаря @property и transition в globals.css.
 */
export function WorldThemeProvider({
  initialWorld = null,
  children,
}: {
  initialWorld?: DirectionId | null;
  children: ReactNode;
}) {
  const [activeWorld, setActiveWorld] = useState<DirectionId | null>(initialWorld);

  useEffect(() => {
    const root = document.documentElement;
    if (activeWorld) {
      root.dataset.world = activeWorld;
    } else {
      delete root.dataset.world;
    }
  }, [activeWorld]);

  const value = useMemo<WorldController>(
    () => ({ activeWorld, setActiveWorld }),
    [activeWorld],
  );

  return <WorldContext.Provider value={value}>{children}</WorldContext.Provider>;
}

/**
 * Следит за секциями-мирами (data-world + id) и подсвечивает активное
 * направление в шапке, бегущей строке и полосе прогресса. Ничего не рендерит.
 */
export function WorldSpy() {
  const { setActiveWorld } = useWorld();

  const handle = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      const world = (visible?.target as HTMLElement | undefined)?.dataset?.world;
      if (world) setActiveWorld(world as DirectionId);
    },
    [setActiveWorld],
  );

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-world][id]"),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(handle, {
      rootMargin: "-38% 0px -38% 0px",
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [handle]);

  return null;
}
