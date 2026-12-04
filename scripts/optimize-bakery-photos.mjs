/**
 * ══════════════════════════════════════════════════════════════════════════
 * ОПТИМИЗАЦИЯ НОВОЙ ПАРТИИ ФОТО ПЕКАРНИ
 * ══════════════════════════════════════════════════════════════════════════
 * Читает исходники из pictures/new_bakery/{hero,cakes,bread,pastry}/, сжимает
 * каждый кадр в .jpg (quality 85, progressive) с максимальной шириной 1600px и
 * пишет в public/images/bakery/ с понятными префиксами:
 *
 *   hero/…   → hero-1.jpg, hero-2.jpg, …
 *   cakes/…  → cakes-1.jpg, cakes-2.jpg, …
 *   bread/…  → bread-1.jpg, …
 *   pastry/… → pastry-1.jpg, …
 *
 * Почему Node + sharp, а не System.Drawing: sharp сам поворачивает кадр по
 * EXIF-ориентации (.rotate()) и сам выбрасывает альфу при flatten → .jpg, а
 * PowerShell рисовал portrait-снимки «как есть» и ронял PNG с прозрачностью.
 *
 * Запуск из корня репозитория:
 *   node scripts/optimize-bakery-photos.mjs
 *
 * После сжатия скрипт печатает ГОТОВЫЕ строки для src/data/teremok.ts: размеры
 * берутся из метаданных записанных файлов, а не из исходников, поэтому в
 * интринсик-размерах next/image не может разойтись с реальностью.
 *
 * sharp лежит в node_modules как опциональная зависимость Next (image
 * optimizer). Если её нет: npm install --save-dev sharp
 * ══════════════════════════════════════════════════════════════════════════
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = path.join(ROOT, "pictures", "new_bakery");
const OUTPUT_DIR = path.join(ROOT, "public", "images", "bakery");

/** Потолки растра: ширина 1600px по требованию, высота — чтобы портреты не весили гигабайт. */
const MAX_WIDTH = 1600;
const MAX_HEIGHT = 2400;
const QUALITY = 85;

/** Что и в какой порядок нумеруем: порядок = сортировка имён исходника. */
const GROUPS = [
  { dir: "hero", prefix: "hero" },
  { dir: "cakes", prefix: "cakes" },
  { dir: "bread", prefix: "bread" },
  { dir: "pastry", prefix: "pastry" },
];

/** Только растровые фото: служебные .xmp/.aae/.DS_Store рядом с кадрами не трогаем. */
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/** Имён исходников много и они с цифрами: обычное сравнение ставит 1141 после 6812. */
function compareNames(a, b) {
  return a.localeCompare(b, "ru", { numeric: true, sensitivity: "base" });
}

/** Снимает все .jpg из public/images/bakery перед новой партией: старые кадры больше не нужны. */
function cleanOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log("создана папка:", path.relative(ROOT, OUTPUT_DIR));
    return;
  }

  const stale = fs
    .readdirSync(OUTPUT_DIR)
    .filter((name) => name.toLowerCase().endsWith(".jpg"));

  for (const name of stale) {
    fs.rmSync(path.join(OUTPUT_DIR, name));
  }

  console.log(`удалено старых кадров: ${stale.length} (${path.relative(ROOT, OUTPUT_DIR)})`);
}

/** Один исходник → готовый веб-кадр + его настоящие размеры. */
async function optimizeOne(sourcePath, targetName) {
  const targetPath = path.join(OUTPUT_DIR, targetName);

  await sharp(sourcePath, { failOn: "none" })
    .rotate() // автоповорот по EXIF Orientation: портреты с телефона остаются портретами
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" }) // PNG с альфой в .jpg иначе падает
    .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
    .toFile(targetPath);

  /* Размеры читаем у записанного файла: это и есть интринсик-размеры для next/image. */
  const meta = await sharp(targetPath).metadata();
  const { size } = fs.statSync(targetPath);

  return { file: targetName, width: meta.width, height: meta.height, bytes: size };
}

async function main() {
  cleanOutputDir();

  const report = [];

  for (const group of GROUPS) {
    const dir = path.join(SOURCE_DIR, group.dir);

    if (!fs.existsSync(dir)) {
      console.warn(`нет папки с исходниками: ${path.relative(ROOT, dir)}`);
      continue;
    }

    const sources = fs
      .readdirSync(dir)
      .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
      .sort(compareNames);

    console.log(`\n=== ${group.dir}: кадров ${sources.length} ===`);

    const frames = [];

    for (const [index, name] of sources.entries()) {
      const targetName = `${group.prefix}-${index + 1}.jpg`;
      const frame = await optimizeOne(path.join(dir, name), targetName);
      frames.push(frame);

      console.log(
        `${targetName}\t${frame.width}x${frame.height}\t${Math.round(frame.bytes / 1024)} KB\t← ${name}`,
      );
    }

    report.push({ group: group.dir, prefix: group.prefix, frames });
  }

  const total = report.reduce((sum, item) => sum + item.frames.length, 0);
  const bytes = report.reduce(
    (sum, item) => sum + item.frames.reduce((acc, frame) => acc + frame.bytes, 0),
    0,
  );

  console.log(
    `\nИТОГО кадров: ${total}, вес: ${(bytes / 1024 / 1024).toFixed(1)} MB, качество: ${QUALITY}, максимум по ширине: ${MAX_WIDTH}px`,
  );

  /* Готовые строки для src/data/teremok.ts — только настоящие размеры. */
  console.log("\n--- строки для BAKERY_FRAMES ---");
  for (const item of report) {
    console.log(`/* ${item.group} */`);
    for (const frame of item.frames) {
      console.log(`  { file: "${frame.file}", width: ${frame.width}, height: ${frame.height} },`);
    }
  }
}

main().catch((error) => {
  console.error("оптимизация упала:", error);
  process.exitCode = 1;
});
