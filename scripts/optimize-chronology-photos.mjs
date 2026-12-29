/**
 * ══════════════════════════════════════════════════════════════════════════
 * ОПТИМИЗАЦИЯ ХРОНИКИ ФОТО ПЕКАРНИ ПО ГОДАМ (2021–2026)
 * ══════════════════════════════════════════════════════════════════════════
 * Читает исходники из внешней папки (по умолчанию E:\VS CODE\HRONOLOGY-bakary-foto,
 * переопределяется аргументом командной строки или переменной HRONOLOGY_SRC) и
 * пишет готовые веб-кадры в public/images/bakery/chronology/<год>/<год>-<NN>.jpg:
 *
 *   …\HRONOLOGY-bakary-foto\2021\2021_06_18_15_10_1E8B0DB4-….JPG
 *     → public/images/bakery/chronology/2021/2021-01.jpg
 *
 * Почему Node + sharp (тот же путь, что у optimize-bakery-photos.mjs): sharp сам
 * поворачивает кадр по EXIF Orientation (.rotate()), сам выбрасывает альфу при
 * flatten → .jpg и сам переупаковывает WebP/PNG в обычный JPEG. PowerShell-рисовка
 * оставляла портреты «как есть» и роняла PNG с прозрачностью.
 *
 * Запуск из корня репозитория:
 *   node scripts/optimize-chronology-photos.mjs
 *   node scripts/optimize-chronology-photos.mjs "D:\другая папка хроники"
 *
 * Исходники вне репозитория скрипт только читает — не удаляет и не меняет.
 *
 * После сжатия скрипт печатает ГОТОВЫЕ строки для src/data/teremok.ts: размеры
 * берутся из метаданных записанных файлов, поэтому интринсик-размеры next/image
 * не могут разойтись с реальностью (их сверяет scripts/verify-photo-sizes.mjs).
 *
 * sharp лежит в node_modules как опциональная зависимость Next (image optimizer).
 * ══════════════════════════════════════════════════════════════════════════
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Годы хроники: порядок обхода папок (от старых к новым). */
const YEARS = ["2021", "2022", "2023", "2024", "2025", "2026"];

/** Потолки растра: ширина 1500px — компромисс между резкостью и весом. */
const MAX_WIDTH = 1500;
const MAX_HEIGHT = 2000;
const QUALITY = 82;

/** Только растровые фото: служебные .xmp/.aae/.DS_Store рядом с кадрами не трогаем. */
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/**
 * Папка с исходниками: аргумент командной строки → переменная окружения → путь
 * по умолчанию. Она вне репозитория, поэтому не попадает в git и не раздувает out/.
 */
function resolveSourceDir() {
  const fromArg = process.argv.slice(2).find((arg) => !arg.startsWith("-"));
  return path.resolve(
    fromArg || process.env.HRONOLOGY_SRC || "E:\\VS CODE\\HRONOLOGY-bakary-foto",
  );
}

const SOURCE_DIR = resolveSourceDir();
const OUTPUT_ROOT = path.join(ROOT, "public", "images", "bakery", "chronology");

/** Имена с UUID и номерами: обычное сравнение ставит 1141 после 6812. */
function compareNames(a, b) {
  return a.localeCompare(b, "ru", { numeric: true, sensitivity: "base" });
}

/** Один исходник → готовый веб-кадр + его настоящие размеры. */
async function optimizeOne(sourcePath, targetPath) {
  await sharp(sourcePath, { failOn: "none" })
    .rotate() // автоповорот по EXIF Orientation: портреты с телефона остаются портретами
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" }) // PNG/WebP с альфой в .jpg иначе падает
    .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
    .toFile(targetPath);

  /* Размеры читаем у записанного файла: это и есть интринсик-размеры для next/image. */
  const meta = await sharp(targetPath).metadata();
  const { size } = fs.statSync(targetPath);

  return { width: meta.width, height: meta.height, bytes: size };
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`нет папки с исходниками: ${SOURCE_DIR}`);
    process.exit(1);
  }

  console.log(`исходники: ${SOURCE_DIR}`);
  console.log(`результат: ${path.relative(ROOT, OUTPUT_ROOT)}\n`);

  const report = [];

  for (const year of YEARS) {
    const dir = path.join(SOURCE_DIR, year);

    if (!fs.existsSync(dir)) {
      console.warn(`нет папки года: ${year}`);
      continue;
    }

    /* Год берём из папки, а не из имени файла: в 2023 лежат кадры «2024_…jpg»,
       иначе хроника перемешалась бы между годами. */
    const sources = fs
      .readdirSync(dir)
      .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
      .sort(compareNames);

    console.log(`=== ${year}: кадров ${sources.length} ===`);

    const outDir = path.join(OUTPUT_ROOT, year);
    fs.mkdirSync(outDir, { recursive: true });

    /* Старые кадры года удаляем: нумерация идёт заново от имён исходников. */
    for (const name of fs.readdirSync(outDir)) {
      if (name.toLowerCase().endsWith(".jpg")) fs.rmSync(path.join(outDir, name));
    }

    const frames = [];

    for (const [index, name] of sources.entries()) {
      const ordinal = String(index + 1).padStart(2, "0");
      const targetName = `${year}-${ordinal}.jpg`;
      const frame = await optimizeOne(path.join(dir, name), path.join(outDir, targetName));
      frames.push({ file: targetName, ...frame });

      console.log(
        `${year}/${targetName}\t${frame.width}x${frame.height}\t${Math.round(frame.bytes / 1024)} KB\t← ${name}`,
      );
    }

    report.push({ year, frames });
  }

  const total = report.reduce((sum, item) => sum + item.frames.length, 0);
  const bytes = report.reduce(
    (sum, item) => sum + item.frames.reduce((acc, frame) => acc + frame.bytes, 0),
    0,
  );

  console.log(
    `\nИТОГО кадров: ${total}, вес: ${(bytes / 1024 / 1024).toFixed(1)} MB, качество: ${QUALITY}, максимум по ширине: ${MAX_WIDTH}px`,
  );

  /* Готовые блоки для src/data/teremok.ts — только настоящие размеры. */
  console.log("\n--- строки для CHRONOLOGY_GROUPS ---");
  for (const item of report) {
    console.log("  {");
    console.log(`    year: ${item.year},`);
    console.log("    frames: [");
    for (const frame of item.frames) {
      console.log(`      { file: "${frame.file}", width: ${frame.width}, height: ${frame.height} },`);
    }
    console.log("    ],");
    console.log("  },");
  }
}

main().catch((error) => {
  console.error("оптимизация упала:", error);
  process.exitCode = 1;
});
