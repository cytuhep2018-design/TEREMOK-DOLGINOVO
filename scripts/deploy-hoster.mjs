#!/usr/bin/env node
/**
 * Прямая публикация статики из `out/` на виртуальный хостинг hoster.by
 * (панель ispmanager, фронтенд nginx → Apache).
 *
 * ЗАЧЕМ СВОЙ СКРИПТ, А НЕ scp папкой:
 *  • rsync по SSH на hoster.by недоступен (оболочка ограничена), а `scp -r`
 *    по ~25 МБ фото и сотням мелких чанков идёт минут десять — каждое окно
 *    соединения оплачивается handshake;
 *  • один поток `tar -czf - | ssh "tar -xz"` передаёт всё содержимое `out/`
 *    разом и заодно захватывает скрытый `.htaccess`, который `scp out/*`
 *    пропускает (shell-глоб не видит файлы с точки);
 *  • очистка сервера выполняется отдельной командой ДО распаковки, иначе
 *    старые JS/CSS-чанки прошлого билда остались бы висеть мусором.
 *
 * ШАГИ:
 *  1) проверка, что `out/` собрана и непустая (свежесть сборки обеспечивает
 *     `npm run build` из npm-скрипта `deploy`);
 *  2) удаление на сервере всего, кроме `.well-known` и `cgi-bin` (там живут
 *     ACME-challenge для Let's Encrypt и служебные скрипты ispmanager — их
 *     потеря ломает SSL и работу панели);
 *  3) отправка архива и распаковка в целевую папку сайта;
 *  4) вывод списка файлов на сервере, чтобы деплой было с чем сверить.
 *
 * ЗАПУСК:  npm run deploy
 *          node scripts/deploy-hoster.mjs --dry-run   (только проверка)
 *
 * SSH-ключ настраивается заранее (ispmanager → «SSH-доступ»). Логин и путь
 * можно переопределить через DEPLOY_SSH_TARGET / DEPLOY_REMOTE_DIR.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "out");

const SSH_TARGET = process.env.DEPLOY_SSH_TARGET ?? "h224688@vh173.hoster.by";
const REMOTE_DIR = process.env.DEPLOY_REMOTE_DIR ?? "www/teremokdolginovo.by";

// На хостинге эти папки не трогаем: .well-known — путь
// /.well-known/acme-challenge/ для перевыпуска SSL-сертификата, cgi-bin —
// служебные обработчики ispmanager.
const KEEP = [".well-known", "cgi-bin"];

const DRY_RUN = process.argv.includes("--dry-run");

/** Путь относительно HOME: оболочка хостинга раскрывает ~/ сама. */
const remotePath = (sub = "") => `${REMOTE_DIR.replace(/\/+$/, "")}${sub ? `/${sub}` : ""}`;

const log = (message) => console.log(message);
const fail = (message) => {
  console.error(`\n✖ ${message}`);
  process.exit(1);
};

/**
 * Команда на сервере. stdin/stdout наследуются от процесса, поэтому ввод
 * пароля и stderr Apache не теряются. Текст .htaccess с `$1` в аргументы ssh
 * никогда не передаётся — PowerShell иначе съедает подстановку.
 */
const ssh = (command, options = {}) =>
  spawnSync("ssh", ["-o", "BatchMode=yes", "-o", "ConnectTimeout=20", SSH_TARGET, command], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });

// ---------------------------------------------------------------------------
// 1. Проверка локальной сборки
// ---------------------------------------------------------------------------
if (!existsSync(OUT_DIR)) {
  fail(`нет папки ${path.relative(ROOT, OUT_DIR)}\\ — собери сайт: npm run build`);
}

const topLevel = readdirSync(OUT_DIR);

if (!topLevel.includes("index.html")) {
  fail('в out/ нет index.html — сборка битая или выключен output: "export"');
}

if (!topLevel.includes(".htaccess")) {
  fail("в out/ нет .htaccess — файл должен лежать в public/, затем пересобери проект");
}

const countFiles = (dir) =>
  readdirSync(dir).reduce((total, entry) => {
    const full = path.join(dir, entry);
    return total + (statSync(full).isDirectory() ? countFiles(full) : 1);
  }, 0);

const localCount = countFiles(OUT_DIR);
log(`out/: ${localCount} файлов, ${topLevel.length} объектов верхнего уровня`);

// ---------------------------------------------------------------------------
// 2. Очистка сервера (KEEP сохраняем)
// ---------------------------------------------------------------------------
// find + rm вместо rm -rf/*: каталоги KEEP остаются на месте вместе с своим
// содержимым, удаляется только то, что положил сюда прошлый деплой.
const cleanCommand = [
  `mkdir -p ~/${remotePath()} && cd ~/${remotePath()}`,
  ...KEEP.map((keep) => `find . -mindepth 1 -maxdepth 1 ! -name '${keep}' -exec rm -rf {} +`),
].join(" && ");

log(`\n→ очистка ${SSH_TARGET}:~/${remotePath()} (кроме ${KEEP.join(", ")})`);

if (DRY_RUN) {
  log(`  [dry-run] ${cleanCommand}`);
} else {
  const clean = ssh(cleanCommand);

  if (clean.status !== 0) {
    fail(`не удалось подключиться или очистить каталог:\n${(clean.stderr || clean.stdout || "").trim()}`);
  }
  if (clean.stderr?.trim()) log(`  предупреждения: ${clean.stderr.trim()}`);
}

// ---------------------------------------------------------------------------
// 3. Архив по SSH: tar -czf - -C out . | ssh "tar -xzf - -C <remote>"
// ---------------------------------------------------------------------------
const extractCommand = `mkdir -p ~/${remotePath()} && tar -xzf - -C ~/${remotePath()}`;

log(`\n→ передача архива на ${SSH_TARGET}:~/${remotePath()}`);

if (DRY_RUN) {
  log('  [dry-run] tar -czf - -C out . | ssh … "tar -xzf - -C ~/<remote>"');
  log("\nпроверка завершена, на сервер ничего не отправлялось");
  process.exit(0);
}

// Архив читаем в память (≈7 МБ gzip — заметно меньше лимита spawnSync) и
// отдаём его удалённому tar на stdin. Два отдельных вызова вместо `cmd1 |
// cmd2` через cmd.exe выбраны намеренно: PowerShell иначе ломает бинарный
// поток, а ~25 МБ фото и так проходят за секунды по каналу hoster.by.
const pack = spawnSync("tar", ["-czf", "-", "-C", "out", "."], {
  cwd: ROOT,
  encoding: "buffer",
  maxBuffer: 256 * 1024 * 1024,
});

if (pack.status !== 0) {
  fail(`tar не смог упаковать out/: ${(pack.stderr ?? "").toString().trim()}`);
}

const unpack = ssh(extractCommand, { input: pack.stdout, encoding: "buffer" });

if (unpack.status !== 0) {
  const reason = (unpack.stderr ?? unpack.stdout ?? "").toString().trim();
  fail(`удалённая распаковка завершилась кодом ${unpack.status}${reason ? `:\n${reason}` : ""}`);
}

const unpackWarnings = (unpack.stderr ?? "").toString().trim();
if (unpackWarnings) log(`  предупреждения tar: ${unpackWarnings}`);

log(`  отправлено ${(pack.stdout.length / 1024 / 1024).toFixed(1)} МБ сжатого архива`);

// ---------------------------------------------------------------------------
// 4. Сверка результата
// ---------------------------------------------------------------------------
const verify = ssh(
  [
    `echo "files: $(find ~/${remotePath()} -type f | wc -l)"`,
    `echo "bytes: $(du -sh ~/${remotePath()} | cut -f1)"`,
    `ls -a ~/${remotePath()}`,
  ].join("; "),
);

if (verify.status !== 0) {
  fail(`не удалось проверить результат: ${(verify.stderr || "").trim()}`);
}

log(`\n${verify.stdout.trim()}`);

const remoteCount = Number(verify.stdout.match(/files:\s*(\d+)/)?.[1] ?? Number.NaN);

if (Number.isFinite(remoteCount) && remoteCount < localCount) {
  log(`\n⚠ на сервере ${remoteCount} файлов против ${localCount} локально — архив дошёл не целиком`);
}

log("\n✔ сайт опубликован: https://teremokdolginovo.by/");
