/**
 * ══════════════════════════════════════════════════════════════════════════
 * ТЕКСТ ЗАЯВКИ И ССЫЛКИ МЕССЕНДЖЕРОВ
 * ══════════════════════════════════════════════════════════════════════════
 * Сервера у сайта-визитки нет: заявка никуда не POSTится. Она превращается в
 * готовое сообщение, а доставку берёт на себя мессенджер. Здесь только чистые
 * функции — собрать текст, собрать ссылку, открыть ссылку, не потеряв тап.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { BAKERY } from "@/data/teremok";
import { formatDateRu, pickPhone } from "@/lib/utils";
import type { MessengerContact } from "@/types/teremok";

/** Поля заявки, из которых собирается сообщение. */
export interface OrderMessageInput {
  /** Подпись сценария: она становится первой строкой сообщения. */
  scenarioLabel: string;
  /** Подпись поля объёма из сценария: «Сколько человек угощаем». */
  portionsLabel: string;
  name: string;
  phone: string;
  /** Дата выдачи в ISO («2026-03-14») или пустая строка. */
  date: string;
  /** Время выдачи «ЧЧ:ММ» или пустая строка. */
  time: string;
  portions: string;
  message: string;
}

/**
 * Заявка одним текстом: те же поля, что гость видит в сводке, только в порядке,
 * который удобно читать пекарю с телефона. Пустые поля не печатаем — в чате
 * они только мешают.
 */
export function buildOrderText(input: OrderMessageInput): string {
  const date = input.date ? formatDateRu(input.date) : "";
  const portions = input.portions.trim();
  const details = input.message.trim();

  const lines = [
    `Заявка в пекарню «${BAKERY.name}» — ${input.scenarioLabel}`,
    `Имя: ${input.name.trim()}`,
    `Телефон: ${input.phone.trim()}`,
  ];

  if (date) lines.push(`Забирают: ${date}`);
  if (input.time) lines.push(`К времени: ${input.time}`);
  if (portions) lines.push(`${input.portionsLabel}: ${portions}`);
  if (details) lines.push(`Детали: ${details}`);

  lines.push(`Адрес: ${BAKERY.shortAddress}`, BAKERY.siteUrl);
  return lines.join("\n");
}

/** Номер телефонного канала мессенджера в виде, который понимает приложение. */
function messengerPhone(contact: MessengerContact): string {
  return pickPhone(BAKERY.phones, contact.phone).number.replace(/[^\d+]/g, "");
}

/**
 * Ссылка на чат с предзаполненным текстом.
 *
 * Telegram: t.me/<username>?text=… Когда username не заводили, берём номер
 * канала заказов — t.me/+375… открывает чат с ним (текст Telegram подставит,
 * только если такой номер уже есть в контактах телефона).
 * Viber: viber://forward?text=… — гость выбирает пекарню из списка и сразу
 * видит готовое сообщение, перепечатывать ничего не нужно.
 */
export function messengerHref(contact: MessengerContact, text: string): string {
  const encoded = encodeURIComponent(text);

  if (contact.id === "viber") return `viber://forward?text=${encoded}`;

  const target = contact.username ?? messengerPhone(contact);
  return `https://t.me/${target}?text=${encoded}`;
}

/**
 * Открывает мессенджер в том же тапе, что и нажатие «Отправить»: window.open
 * вызывается синхронно из обработчика формы, иначе браузер объявляет окно
 * всплывающим и молча его режет. Кастомные схемы (viber://, tel:) ведём в
 * текущем окне — под них браузер оставляет пустую вкладку, а попапом такой
 * переход не считается.
 */
export function openMessenger(href: string): void {
  if (typeof window === "undefined") return;

  if (!/^https?:/i.test(href)) {
    window.location.assign(href);
    return;
  }

  const popup = window.open(href, "_blank");
  if (!popup) {
    /* Поп-up всё-таки заблокирован: уводим в текущем окне, чтобы заявка не
       осталась неотправленной. */
    window.location.assign(href);
    return;
  }
  popup.opener = null;
}
