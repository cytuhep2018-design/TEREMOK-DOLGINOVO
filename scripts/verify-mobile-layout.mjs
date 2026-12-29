/**
 * Проверка мобильной вёрстки 9:16 (360px–430px) перед публикацией.
 *
 * Скрипт читает собранный `out/index.html` и сверяет то, что должно быть видно
 * человеку с телефона: компактный первый экран, три счётчика в одну строку,
 * сетка галереи `grid-cols-2`, нижняя панель звонка и отступ под неё, а также
 * отсутствие «непереносимых» блоков, которые могли бы распушить страницу шире
 * экрана. Ничего не запускает — только регулярки по статическому HTML, поэтому
 * работает на любой машине без браузера.
 *
 * Запуск: `npm run build && node scripts/verify-mobile-layout.mjs`
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname, "..");
const PAGE = path.join(ROOT, "out", "index.html");

if (!existsSync(PAGE)) {
  console.error("НЕТ out/index.html — собери проект (npm run build)");
  process.exit(1);
}

const html = readFileSync(PAGE, "utf8");

/** Проверки вида [заголовок, условие-функция, что печатать при провале]. */
const checks = [
  {
    name: "Компактный кадр Hero урезан по высоте (max-h-[260px])",
    ok: () => html.includes("max-h-[260px]"),
    hint: "Первый экран на 9:16 не должен съедаться большим фото.",
  },
  {
    name: "Заголовок Hero на мобильном — text-3xl",
    ok: () => /class="[^"]*max-w-\[20ch\][^"]*text-3xl[^"]*"/.test(html),
    hint: "H1 обязан быть читаемым и не вылезать за правый край.",
  },
  {
    name: "Счётчики 08:00 / 90+ / 7 дней в сетке grid-cols-3",
    ok: () => html.includes("grid grid-cols-3 gap-3 sm:contents"),
    hint: "Компактная полоса фактов влезает в один ряд без переноса цифр.",
  },
  {
    name: "Галерея на мобильном — grid-cols-2",
    ok: () => html.includes("grid-flow-row-dense grid-cols-2"),
    hint: "Плитки держат фиксированный аспект и не ломают сетку.",
  },
  {
    name: "Нижняя панель звонка на месте (fixed inset-x-0 bottom-0)",
    ok: () => html.includes("fixed inset-x-0 bottom-0"),
    hint: "md:hidden-панель даёт один тап до телефона пекарни.",
  },
  {
    name: "Отступ под панель — pb-24 md:pb-0 на main",
    ok: () => /<main[^>]*class="[^"]*pb-24 md:pb-0/.test(html),
    hint: "Иначе панель ляжет на реквизиты ООО «ГРЕС-плюс» в подвале.",
  },
  {
    name: "Реквизиты УНП в подвале с переносом слов",
    ok: () => /УНП/.test(html) && html.includes("break-words"),
    hint: "Длинная юридическая строка обязана переноситься, а не резать экран.",
  },
  {
    name: "GPS-координаты скрыты на мобильном (hidden sm:inline)",
    ok: () => /num hidden text-\[0\.62rem\][^"]*sm:inline/.test(html),
    hint: "Строка «GPS 54.645719, 27.477832» на 360px вылезала за край.",
  },
  {
    name: "Бегущая строка обрезана по контейнеру (overflow-hidden)",
    ok: () => /class="[^"]*relative flex w-full overflow-hidden[^"]*"/.test(html),
    hint: "Marquee не должен создавать горизонтальный скролл.",
  },
  {
    name: "<main> закрыт от горизонтального вылезания (max-w-full overflow-x-clip)",
    ok: () => /<main[^>]*class="[^"]*max-w-full overflow-x-clip/.test(html),
    hint: "Без clip на main длинный текст секции распузует страницу на 320px.",
  },
  {
    name: "Пилюля статуса работы переносится, а не режется (flex-wrap + break-words)",
    ok: () => /class="[^"]*inline-flex max-w-full flex-wrap[^"]*break-words[^"]*backdrop-blur-md/.test(html),
    hint: "«Открыто сейчас · 08:14» вместе с названием сезона не влезает в 320px.",
  },
  {
    name: "Экран публикаций на месте и карточки в один столбец (id=press, grid-cols-1)",
    ok: () =>
      html.includes('id="press"') &&
      /class="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"/.test(html),
    hint: "Материалы СМИ обязаны идти в один столбец на мобильном и не резать край.",
  },
];


const problems = [];
let passed = 0;

for (const check of checks) {
  if (check.ok()) {
    passed += 1;
    console.log(`OK   ${check.name}`);
  } else {
    problems.push(`${check.name}\n     → ${check.hint}`);
    console.log(`FAIL ${check.name}`);
  }
}

console.log(`\nпроверок пройдено: ${passed}/${checks.length}`);

if (problems.length) {
  console.error("\nПРОБЛЕМЫ МОБИЛЬНОЙ ВЁРСТКИ:");
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log("мобильная вёрстка 9:16 в порядке");
