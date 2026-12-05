/**
 * Проверка собранного экспорта перед публикацией на GitHub Pages.
 *
 * `images.unoptimized` + `output: "export"` означают, что `next/image` не подставляет
 * `basePath` в `src`, поэтому каждый путь к `public/images/...` и `public/textures/...`
 * обязан идти через `withBasePath()`. Скрипт читает `BASE_PATH` из
 * `src/lib/base-path.ts`, собирает все такие пути из `out/*.html` и `out/*.txt`
 * (RSC-_payload_ тоже) и режет те, что прилетели без префикса или указывают на файл,
 * которого в `out/` нет.
 *
 * Запуск: `npm run build && node scripts/verify-base-paths.mjs`
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "out");
const ASSET_RE = /(?:src|href|content)="([^"]*?\/(?:images|textures)\/[^"]+?)"/g;
const CSS_URL_RE = /url\((['"]?)([^)'"]*?\/(?:images|textures)\/[^)'"]+?)\1\)/g;

const config = readFileSync(path.join(ROOT, "src", "lib", "base-path.ts"), "utf8");
const baseMatch = config.match(/export const BASE_PATH[^=]*=\s*"([^"]*)"/);

if (!baseMatch) {
  console.error("BASE_PATH не найден в src/lib/base-path.ts");
  process.exit(1);
}

const basePath = baseMatch[1];

if (basePath === "") {
  console.log("BASE_PATH пуст — локальный режим, префикс не требуется");
  process.exit(0);
}

if (!existsSync(OUT)) {
  console.error("НЕТ ПАПКИ out/ — включи output: \"export\" и собери проект");
  process.exit(1);
}

const walk = (dir, files = []) => {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
};

const pages = walk(OUT).filter((file) => /\.(html|txt)$/.test(file));
const refs = new Set();
let optimizerHits = 0;

for (const file of pages) {
  const text = readFileSync(file, "utf8")
    .replace(/\\u002F/g, "/")
    .replace(/\\\//g, "/");
  for (const re of [ASSET_RE, CSS_URL_RE]) {
    for (const match of text.matchAll(re)) refs.add(match[2] ?? match[1]);
  }
  if (pages.length && file.endsWith(".html") && text.includes("/_next/image")) optimizerHits += 1;
}

const problems = [];
let ok = 0;

for (const ref of refs) {
  let target = ref.split("?")[0];
  // OG/Twitter-превью и JSON-LD отдают абсолютный URL деплоя — сверяем путь.
  if (/^https?:/i.test(target)) {
    try {
      target = new URL(target).pathname;
    } catch {
      /* оставляем как есть — попадёт в problems */
    }
  }
  if (!target.startsWith(`${basePath}/`)) {
    problems.push(`NO-PREFIX: ${ref}`);
    continue;
  }
  if (!existsSync(path.join(OUT, target.slice(basePath.length)))) {
    problems.push(`MISSING: ${ref}`);
    continue;
  }
  ok += 1;
}

console.log(`BASE_PATH: ${basePath}`);
console.log(`страниц в out/: ${pages.length}, уникальных путей на ассеты: ${refs.size}`);
console.log(`с префиксом и существующих: ${ok}`);
console.log(`html с /_next/image (должно быть 0): ${optimizerHits}`);

if (optimizerHits > 0) problems.push("OPTIMIZER: в html встретился /_next/image — next/image не отдаёт unoptimized");
console.log(problems.length ? problems.slice(0, 15).join("\n") : "расхождений нет");
process.exit(problems.length ? 1 : 0);
