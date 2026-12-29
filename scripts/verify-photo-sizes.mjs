/**
 * Временная проверка: сверяет размеры кадров, записанные в src/data/teremok.ts,
 * с настоящими метаданными файлов из public/images/bakery. Кадровая разметка
 * (bento, обложки, лайтбокс) живёт на этих числах, поэтому расхождение
 * означает кривую сетку или прыжок вёрстки при загрузке.
 *
 * Обход рекурсивный: хроника пекарни лежит в подпапках по годам
 * (bakery/chronology/2021…2026), и плоский readdir не увидел бы ни одного из
 * 99 архивных кадров. Кадр хроники ищется по имени файла: имена вида
 * «2024-13.jpg» уникальны на всё дерево, а `CHRONOLOGY_GROUPS` объявляет их без
 * пути — годовую папку подставляет shot(). Каталог берём с диска: пропущенный в
 * данных кадр остаётся UNUSED и валит проверку, а не перекрывается соседом.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA_FILE = path.join(ROOT, "src", "data", "teremok.ts");
const PHOTO_DIR = path.join(ROOT, "public", "images", "bakery");

const FRAME_RE = /\{\s*file:\s*"([a-z0-9-]+\.jpg)",\s*width:\s*(\d+),\s*height:\s*(\d+)/g;
const SHOT_RE = /shot\(\s*"bakery",\s*"([a-z0-9-]+\.jpg)"\s*,\s*"[^"]*"\s*,\s*(\d+)\s*,\s*(\d+)/g;

/** Кадр объявлен одним именем файла; годовую папку даёт путь с диска. */

/**
 * Все .jpg под PHOTO_DIR — относительные пути вида «cakes-1.jpg» и
 * «chronology/2024/2024-01.jpg». Рекурсия нужна из-за годовых папок хроники.
 */
async function walkPhotos(dir, prefix = "") {
  const found = [];

  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      found.push(...(await walkPhotos(path.join(dir, entry.name), `${prefix}${entry.name}/`)));
    } else if (entry.name.toLowerCase().endsWith(".jpg")) {
      found.push(`${prefix}${entry.name}`);
    }
  }

  return found.sort();
}

const source = await readFile(DATA_FILE, "utf8");
const declared = new Map();

/** Один записанный в данных кадр: имя файла + заявленные размеры. */
function declareFrame(file, width, height) {
  const entry = declared.get(file) ?? new Set();
  entry.add(`${width}x${height}`);
  declared.set(file, entry);
}

for (const re of [FRAME_RE, SHOT_RE]) {
  for (const match of source.matchAll(re)) {
    const [, file, width, height] = match;
    declareFrame(file, width, height);
  }
}

const files = await walkPhotos(PHOTO_DIR);
const problems = [];

for (const rel of files) {
  /* Хроника объявлена без годовой папки, поэтому кадр ищем по имени: имена
     «<год>-<NN>.jpg» уникальны на всё дерево, соседний снимок его не подменит. */
  const sizes = declared.get(rel.split("/").pop());

  if (!sizes || sizes.size === 0) {
    problems.push(`UNUSED: ${rel}`);
    continue;
  }

  const metadata = await sharp(path.join(PHOTO_DIR, rel)).metadata();
  const actual = `${metadata.width}x${metadata.height}`;

  if (![...sizes].includes(actual)) {
    problems.push(`MISMATCH: ${rel} — файл ${actual}, в данных ${[...sizes].join(" / ")}`);
  }
}

for (const file of declared.keys()) {
  if (!files.some((rel) => rel.split("/").pop() === file)) {
    problems.push(`MISSING FILE: ${file}`);
  }
}

/* Плоские кадры (сюжетные группы) против кадров в годовых подпапках хроники. */
const flat = files.filter((rel) => !rel.includes("/"));

console.log(
  `файлов в папке: ${files.length} (в подпапках годов: ${files.length - flat.length}), кадров в данных: ${declared.size}`,
);
console.log(problems.length ? problems.join("\n") : "расхождений нет");
process.exit(problems.length ? 1 : 0);
