import { withBasePath } from "@/lib/base-path";

/**
 * Плёночное зерно + виньетка + световые пятна. Слой живёт поверх контента
 * и не перехватывает клики; цвета берутся из палитры активного «мира».
 */
export function NoiseOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
      {/* Световые пятна мира */}
      <span className="absolute -top-32 -left-24 size-[36rem] rounded-full bg-[var(--wm-accent-soft)] blur-[120px] motion-safe:animate-float" />
      <span
        className="absolute right-[-10rem] bottom-[-6rem] size-[30rem] rounded-full opacity-70 blur-[130px] motion-safe:animate-float"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--wm-accent-2) 30%, transparent), transparent 65%)",
          animationDelay: "2.4s",
        }}
      />

      {/* Виньетка */}
      <span className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,transparent_35%,rgba(0,0,0,0.55)_100%)]" />

      {/* Зерно */}
      <span
        className="absolute inset-0 opacity-[0.16] mix-blend-soft-light"
        style={{
          backgroundImage: `url(${withBasePath("/textures/grain.svg")})`,
          backgroundSize: "240px 240px",
          backgroundRepeat: "repeat",
        }}
      />
    </div>
  );
}
