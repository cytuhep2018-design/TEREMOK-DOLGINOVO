/**
 * Временная проверка: сверяет размеры кадров, записанные в src/data/teremok.ts,
 * с настоящими метаданными файлов из public/images/bakery. Кадровая разметка
 * (bento, обложки, лайтбокс) живёт на этих числах, поэтому расхождение
 * означает кривую сетку или прыжок вёрстки при загрузке.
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

const source = await readFile(DATA_FILE, "utf8");
const declared = new Map();

for (const re of [FRAME_RE, SHOT_RE]) {
  for (const match of source.matchAll(re)) {
    const [, file, width, height] = match;
    const entry = declared.get(file) ?? new Set();
    entry.add(`${width}x${height}`);
    declared.set(file, entry);
  }
}

const files = (await readdir(PHOTO_DIR)).filter((file) => file.endsWith(".jpg"));
const problems = [];

for (const file of files) {
  const sizes = declared.get(file);

  if (!sizes || sizes.size === 0) {
    problems.push(`UNUSED: ${file}`);
    continue;
  }

  const metadata = await sharp(path.join(PHOTO_DIR, file)).metadata();
  const actual = `${metadata.width}x${metadata.height}`;

  if (![...sizes].includes(actual)) {
    problems.push(`MISMATCH: ${file} — файл ${actual}, в данных ${[...sizes].join(" / ")}`);
  }
}

for (const file of declared.keys()) {
  if (!files.includes(file)) problems.push(`MISSING FILE: ${file}`);
}

console.log(`файлов в папке: ${files.length}, кадров в данных: ${declared.size}`);
console.log(problems.length ? problems.join("\n") : "расхождений нет");
process.exit(problems.length ? 1 : 0);
