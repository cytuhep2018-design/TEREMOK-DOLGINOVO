"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЗАЯВКА В ПЕКАРНЮ — провайдер модалки + сам диалог
 * ══════════════════════════════════════════════════════════════════════════
 * Кнопки «Заказать торт или каравай», кнопки карточек ассортимента и кнопки
 * экрана локации ведут в один диалог: `OrderProvider` держит его состояние на
 * уровне layout, а любая секция открывает нужным сценарием —
 * `useOrder().open("karavai")`.
 *
 * Даты — только через внешний стор. `new Date()` внутри клиентского рендера
 * Next 16 на cacheComponents признаёт нестабильным значением prerender,
 * поэтому минимальная дата заявки появляется после mount (useTodayIso): до
 * первой сверки у поля нет `min`, и серверный HTML с клиентским не расходится.
 *
 * Сервера у сайта-визитки нет: заявка не улетает в API, а превращается в
 * готовый текст и уходит в мессенджер — Telegram или Viber. Чат открывается
 * синхронно из обработчика «Отправить» (см. openMessenger в lib/order-message),
 * поэтому браузер не считает окно всплывающим. На экране подтверждения лежат
 * запасные выходы: тот же чат, копирование текста и звонок.
 * ══════════════════════════════════════════════════════════════════════════
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, PhoneCall, Send, TriangleAlert, X } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { MorphTabs, type MorphTabItem } from "@/components/motion/MorphTabs";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";
import { useLockBodyScroll } from "@/lib/hooks/useLockBodyScroll";
import { useTodayIso } from "@/lib/hooks/useTodayIso";
import {
  BAKERY,
  DEFAULT_MESSENGER_ID,
  DEFAULT_ORDER_SCENARIO,
  ORDER_OPTIONS,
  ORDER_OPTION_BY_ID,
  SECTION_COPY,
} from "@/data/teremok";
import {
  cn,
  formatDateRu,
  formatPhoneRu,
  isValidPhoneBy,
  pickPhone,
  toPhoneHref,
} from "@/lib/utils";
import {
  buildOrderText,
  messengerHref,
  openMessenger,
} from "@/lib/order-message";
import type {
  MessengerContact,
  MessengerId,
  OrderOption,
  OrderScenario,
} from "@/types/teremok";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Объём заказа: число сверяем с диапазоном, а текст вида
 * «10 хлебов и 20 ватрушек» проверяем только на непустоту.
 */
const PORTIONS_MIN = 1;
const PORTIONS_MAX = 200;

/** Фокусные элементы диалога — по ним ходит трап клавиатуры. */
const FOCUSABLE_SELECTOR =
  "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";

interface OrderController {
  /** Открыть диалог; без аргумента — сценарий по умолчанию (торт на заказ). */
  open: (scenario?: OrderScenario) => void;
  isOpen: boolean;
  scenario: OrderScenario;
}

const OrderContext = createContext<OrderController>({
  open: () => undefined,
  isOpen: false,
  scenario: DEFAULT_ORDER_SCENARIO,
});

/** Открыть заявку из любой секции: `const { open } = useOrder()`. */
export function useOrder(): OrderController {
  return useContext(OrderContext);
}

/**
 * Держит состояние диалога над всей страницей: шапка, первый экран, карточки
 * ассортимента и экран локации открывают одну и ту же модалку, а не свою копию.
 */
export function OrderProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scenario, setScenario] = useState<OrderScenario>(DEFAULT_ORDER_SCENARIO);

  const open = useCallback((next?: OrderScenario) => {
    if (next) setScenario(next);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<OrderController>(
    () => ({ open, isOpen, scenario }),
    [open, isOpen, scenario],
  );

  return (
    <OrderContext.Provider value={value}>
      {children}
      <OrderModal
        scenario={scenario}
        open={isOpen}
        onClose={close}
        onScenarioChange={setScenario}
      />
    </OrderContext.Provider>
  );
}

/** Поля заявки: всё в одном объекте, чтобы сброс был одной строкой. */
interface OrderForm {
  name: string;
  phone: string;
  date: string;
  /** Желаемое время выдачи «ЧЧ:ММ» — поле необязательное. */
  time: string;
  portions: string;
  message: string;
}

type FieldKey = keyof OrderForm;
type FormErrors = Partial<Record<FieldKey, string>>;
type OrderCopy = (typeof SECTION_COPY)["order"];

const EMPTY_FORM: OrderForm = {
  name: "",
  phone: "",
  date: "",
  time: "",
  portions: "",
  message: "",
};

/**
 * Проверка заявки. Даты сравниваем строками ISO: лексикографический порядок
 * у «ГГГГ-ММ-ДД» совпадает с хронологическим, поэтому время не разбираем.
 * Поле объёма терпеливое: текстовый ответ тоже принят, а число сверяется
 * с диапазоном PORTIONS_MIN…PORTIONS_MAX.
 */
function validateForm(
  form: OrderForm,
  option: OrderOption,
  minDate: string,
  copy: OrderCopy,
): FormErrors {
  const errors: FormErrors = {};

  if (form.name.trim().length < 2) errors.name = copy.errorName;
  if (!isValidPhoneBy(form.phone)) errors.phone = copy.errorPhone;

  if (!form.date) {
    if (option.dateRequired) errors.date = copy.errorDate;
  } else if (minDate && form.date < minDate) {
    errors.date = copy.errorDatePast;
  }

  const portions = form.portions.trim();
  if (!portions) {
    if (option.portionsRequired) errors.portions = copy.errorPortions;
  } else {
    const numeric = Number.parseInt(portions, 10);
    const isPlainNumber = String(numeric) === portions;
    if (isPlainNumber && (numeric < PORTIONS_MIN || numeric > PORTIONS_MAX)) {
      errors.portions = copy.errorPortions;
    }
  }

  return errors;
}

/** Классы поля: ошибка читается цветом, иконкой и aria-invalid одновременно. */
function fieldClass(invalid: boolean): string {
  return cn(
    "w-full rounded-2xl border bg-[color-mix(in_oklab,var(--wm-bg)_62%,transparent)] px-4 py-3 text-base text-[var(--wm-ink)] outline-none transition-colors duration-300",
    "placeholder:text-[color-mix(in_oklab,var(--wm-muted)_70%,transparent)]",
    invalid
      ? "border-danger-500 focus:border-danger-400"
      : "border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] hover:border-[color-mix(in_oklab,var(--wm-ink)_26%,transparent)] focus:border-[var(--wm-accent)]",
  );
}

/** Подпись поля: та же пропись с трекингом, что у заголовков панелей. */
function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <label
        htmlFor={htmlFor}
        className="text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase"
      >
        {children}
      </label>
      {hint ? <span className="text-[0.68rem] text-[var(--wm-muted)]">{hint}</span> : null}
    </span>
  );
}

/** Строка ошибки под полем. */
function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;

  return (
    <span id={id} className="flex items-center gap-2 text-xs leading-snug text-danger-400">
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
      {text}
    </span>
  );
}

/** Строка сводки на экране подтверждения. */
function SummaryRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;

  return (
    <div className="flex items-start justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-2.5 last:border-b-0">
      <span className="text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase">
        {label}
      </span>
      <span className="max-w-[62%] text-right text-sm leading-snug font-medium break-words text-[var(--wm-ink)]">
        {value}
      </span>
    </div>
  );
}

/**
 * Диалог заявки: открыт, пока `open === true`. Выход проигрывается через
 * AnimatePresence, фокус возвращается на кнопку, которая диалог открыла.
 */
function OrderModal({
  scenario,
  open,
  onClose,
  onScenarioChange,
}: {
  scenario: OrderScenario;
  open: boolean;
  onClose: () => void;
  onScenarioChange: (scenario: OrderScenario) => void;
}) {
  const reducedMotion = useReducedMotion() ?? false;
  const copy = SECTION_COPY.order;
  const option = ORDER_OPTION_BY_ID[scenario];
  const phone = pickPhone(BAKERY.phones, option.phone);

  const [form, setForm] = useState<OrderForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sent, setSent] = useState(false);
  /* Мессенджер заявки: по умолчанию Telegram — его ссылка обычный https, такие
     окна браузеры не режут. Переключается гостем в один тап прямо в форме. */
  const [messenger, setMessenger] = useState<MessengerId>(DEFAULT_MESSENGER_ID);
  const { state: copyState, copy: copyOrderText } = useCopyToClipboard();

  /* «Сегодня» приходит извне через useSyncExternalStore: new Date() внутри
     клиентского рендера Next 16 признаёт нестабильным значением prerender. */
  const minDate = useTodayIso(BAKERY.timezone);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  /* Смена сценария снимает ошибку даты и объёма: в одних сценариях поля
     обязательны (торт, каравай), в других — просто подсказка. */
  const handleScenarioChange = useCallback(
    (next: OrderScenario) => {
      onScenarioChange(next);
      setErrors((current) =>
        current.date || current.portions
          ? { ...current, date: undefined, portions: undefined }
          : current,
      );
    },
    [onScenarioChange],
  );

  const reset = useCallback(() => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSent(false);
    setMessenger(DEFAULT_MESSENGER_ID);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useLockBodyScroll(open);

  /* Esc закрывает диалог, Tab ходит по кругу только внутри него. */
  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (!firstEl || !lastEl) return;

      const active = document.activeElement;
      if (!focusable.includes(active as HTMLElement)) {
        event.preventDefault();
        firstEl.focus();
        return;
      }
      if (event.shiftKey && (active === firstEl || active === panel)) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && active === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleClose, open]);

  /* Фокус заходит в диалог и возвращается на кнопку-открыватель при закрытии. */
  useEffect(() => {
    if (!open) return;

    const opener =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => {
      if (sent) closeRef.current?.focus();
      else nameRef.current?.focus();
    }, 240);

    return () => {
      window.clearTimeout(timer);
      opener?.focus({ preventScroll: true });
    };
  }, [open, sent]);

  const tabs = useMemo<MorphTabItem<OrderScenario>[]>(
    () =>
      ORDER_OPTIONS.map((item) => ({
        id: item.id,
        label: item.label,
        hint: item.hint,
        icon: <Icon name={item.icon} className="size-4" />,
      })),
    [],
  );

  /* Чипы мессенджера: порядок, подписи и иконки — в BAKERY.messengers. */
  const messengerTabs = useMemo<MorphTabItem<MessengerId>[]>(
    () =>
      BAKERY.messengers.map((item) => ({
        id: item.id,
        label: item.label,
        icon: <Icon name={item.icon} className="size-4" />,
      })),
    [],
  );

  /* Текст заявки пересобирается с каждым полем: он и в чате, и в сводке, и в
     копировании — источник у всех один, расхождений быть не может. */
  const orderText = useMemo(
    () =>
      buildOrderText({
        scenarioLabel: option.label,
        portionsLabel: option.portionsLabel,
        name: form.name,
        phone: form.phone,
        date: form.date,
        time: form.time,
        portions: form.portions,
        message: form.message,
      }),
    [option, form],
  );

  /* Ссылки открываем заранее: обработчик отправки должен только вызвать
     openMessenger, без работы со строками в момент тапа. */
  const messengerLinks = useMemo(
    () =>
      BAKERY.messengers.map((contact) => ({
        contact,
        href: messengerHref(contact, orderText),
      })),
    [orderText],
  );

  const activeMessenger = useMemo<MessengerContact>(
    () =>
      BAKERY.messengers.find((contact) => contact.id === messenger) ??
      BAKERY.messengers[0],
    [messenger],
  );

  const update =
    (key: FieldKey) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const raw = event.target.value;
      const value = key === "phone" ? formatPhoneRu(raw) : raw;

      setForm((current) => ({ ...current, [key]: value }));
      setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateForm(form, option, minDate, copy);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    /* Чат открываем прямо здесь: это всё ещё тап гостя, поэтому браузер не
       считает окно всплывающим. Ссылка с готовым текстом заявки уже собрана. */
    const link = messengerLinks.find(
      (item) => item.contact.id === activeMessenger.id,
    );
    openMessenger((link ?? messengerLinks[0]).href);
    setSent(true);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="order-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.title}: ${option.label}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.36, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[210] bg-night-950/92 backdrop-blur-2xl"
        >
          {/* Клик мимо панели закрывает диалог: под панелью лежит невидимый слой. */}
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.sentCloseLabel}
            tabIndex={-1}
            className="absolute inset-0 h-full w-full cursor-default"
          />

          <div className="relative flex min-h-full items-center justify-center px-3 py-6 sm:px-6 lg:px-10">
            <motion.div
              ref={panelRef}
              role="document"
              tabIndex={-1}
              data-lenis-prevent
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: EASE_OUT_EXPO }}
              className="no-scrollbar max-h-[calc(100svh-3rem)] w-full max-w-[58rem] overflow-y-auto rounded-[1.9rem] bg-[color-mix(in_oklab,var(--wm-surface)_78%,transparent)] shadow-[0_80px_200px_-60px_rgba(0,0,0,0.95)] outline-none backdrop-blur-2xl"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--wm-accent)] to-transparent"
              />

              <div className="flex items-start justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-5 sm:p-7">
                <div className="flex min-w-0 flex-col gap-3">
                  <Kicker>{copy.kicker}</Kicker>
                  <h2 className="text-2xl leading-[1.08] font-extrabold sm:text-3xl">
                    {copy.title}
                  </h2>
                  <p className="max-w-xl text-sm leading-relaxed text-[var(--wm-muted)] sm:text-base">
                    {option.invitation}
                  </p>
                </div>

                <button
                  ref={closeRef}
                  type="button"
                  onClick={handleClose}
                  aria-label={copy.closeLabel}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="order-sent"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: reducedMotion ? 0.2 : 0.54, ease: EASE_OUT_EXPO }}
                    className="p-5 sm:p-7"
                  >
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-[color-mix(in_oklab,var(--wm-accent)_14%,transparent)] text-[var(--wm-accent)]">
                      <Check className="size-7" strokeWidth={1.6} aria-hidden="true" />
                    </span>

                    <h3 className="font-display mt-5 text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight font-semibold">
                      {copy.sentTitle}
                    </h3>
                    <p className="mt-3 max-w-lg text-[0.98rem] leading-relaxed text-[var(--wm-muted)]">
                      {copy.sentText}
                    </p>

                    <div className="mt-7 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-4 sm:p-5">
                      <SummaryRow label={copy.sentScenarioLabel} value={option.label} />
                      <SummaryRow label={copy.sentNameLabel} value={form.name.trim()} />
                      <SummaryRow
                        label={copy.sentPhoneLabel}
                        value={phone ? `${phone.label}: ${phone.number}` : ""}
                      />
                      <SummaryRow label={copy.sentDateLabel} value={formatDateRu(form.date)} />
                      <SummaryRow label={copy.sentTimeLabel} value={form.time} />
                      <SummaryRow label={copy.sentPortionsLabel} value={form.portions.trim()} />
                      <SummaryRow label={copy.sentMessageLabel} value={form.message.trim()} />
                      <SummaryRow
                        label={copy.sentWhereLabel}
                        value={activeMessenger.label}
                      />
                    </div>

                    {/* Главный блок подтверждения: чат открылся с готовым
                        текстом, здесь держим запасные выходы — тот же чат
                        другим приложением, копирование текста и звонок. */}
                    <div className="mt-6 flex flex-col gap-4 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-accent)_26%,transparent)] p-4 sm:p-5">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase">
                          {copy.sentMessengerLabel}
                        </span>
                        <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                          {copy.sentMessengerHint}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {messengerLinks.map(({ contact, href }) => (
                          <MagneticButton
                            key={contact.id}
                            href={href}
                            variant={
                              contact.id === activeMessenger.id ? "primary" : "outline"
                            }
                            strength={14}
                            /* Viber живёт по схеме viber:// — его ведём в этом же
                               окне, иначе браузер оставляет пустую вкладку. */
                            external={contact.id === "telegram"}
                            iconLeft={<Icon name={contact.icon} className="size-4" />}
                          >
                            {contact.id === "telegram"
                              ? copy.sentTelegramLabel
                              : copy.sentViberLabel}
                          </MagneticButton>
                        ))}
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase">
                          {copy.sentTextLabel}
                        </span>
                        <p className="select-all rounded-2xl border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-bg)_45%,transparent)] p-3.5 text-sm leading-relaxed whitespace-pre-line text-[var(--wm-ink)]">
                          {orderText}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <MagneticButton
                          variant="ghost"
                          size="sm"
                          strength={12}
                          onClick={() => void copyOrderText(orderText)}
                          iconLeft={
                            <Copy className="size-4" strokeWidth={1.9} aria-hidden="true" />
                          }
                        >
                          {copyState === "copied"
                            ? copy.sentCopiedLabel
                            : copyState === "error"
                              ? copy.sentCopyErrorLabel
                              : copy.sentCopyLabel}
                        </MagneticButton>
                        <span className="sr-only" role="status" aria-live="polite">
                          {copyState === "copied"
                            ? copy.sentCopiedLabel
                            : copyState === "error"
                              ? copy.sentCopyErrorLabel
                              : ""}
                        </span>
                      </div>
                    </div>

                    {/* Что уточним по заявке — список живёт в сценарии заявки. */}
                    <div className="mt-6 flex flex-col gap-3">
                      <span className="text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase">
                        {copy.sentChecklistLabel}
                      </span>
                      <ul className="flex flex-col gap-2">
                        {option.checklist.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-sm leading-snug text-[var(--wm-ink)]"
                          >
                            <Check
                              className="mt-0.5 size-4 shrink-0 text-[var(--wm-accent)]"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <MagneticButton
                        href={phone ? toPhoneHref(phone.number) : undefined}
                        strength={16}
                        iconLeft={
                          <PhoneCall className="size-4" strokeWidth={1.9} aria-hidden="true" />
                        }
                      >
                        {copy.sentCallLabel}
                      </MagneticButton>

                      <MagneticButton
                        variant="outline"
                        strength={14}
                        onClick={reset}
                        iconLeft={<Send className="size-4" strokeWidth={1.9} aria-hidden="true" />}
                      >
                        {copy.sentAgainLabel}
                      </MagneticButton>
                    </div>

                    <p className="mt-5 text-xs leading-relaxed text-[var(--wm-muted)]">
                      {copy.sentNote}
                    </p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="order-form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 18 }}
                    transition={{ duration: reducedMotion ? 0.2 : 0.44, ease: EASE_OUT_EXPO }}
                    className="flex flex-col gap-6 p-5 sm:p-7"
                  >
                    {/* Сценарий: переключает обязательность даты и объёма. Роль
                        группы вкладок и её подпись MorphTabs берёт на себя,
                        поэтому здесь только визуальная пропись без <label>. */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                        {copy.scenariosLabel}
                      </span>
                      <MorphTabs
                        ariaLabel={copy.scenariosLabel}
                        tabs={tabs}
                        active={scenario}
                        onChange={handleScenarioChange}
                        layoutId="order-scenario-pill"
                        className="flex-wrap"
                      />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="order-name">{copy.nameLabel}</FieldLabel>
                        <input
                          id="order-name"
                          ref={nameRef}
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder={copy.namePlaceholder}
                          value={form.name}
                          onChange={update("name")}
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={errors.name ? "order-name-error" : undefined}
                          className={fieldClass(Boolean(errors.name))}
                        />
                        <FieldError id="order-name-error" text={errors.name} />
                      </div>

                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="order-phone">{copy.phoneLabel}</FieldLabel>
                        <input
                          id="order-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder={BAKERY.phones[0].number}
                          value={form.phone}
                          onChange={update("phone")}
                          aria-invalid={errors.phone ? true : undefined}
                          aria-describedby={
                            errors.phone ? "order-phone-error" : "order-phone-hint"
                          }
                          className={fieldClass(Boolean(errors.phone))}
                        />
                        {phone && !errors.phone ? (
                          <span
                            id="order-phone-hint"
                            className="text-xs leading-snug text-[var(--wm-muted)]"
                          >
                            {phone.label}: {phone.hint}
                          </span>
                        ) : (
                          <FieldError id="order-phone-error" text={errors.phone} />
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <FieldLabel
                          htmlFor="order-date"
                          hint={option.dateRequired ? copy.errorDate : copy.dateOptionalLabel}
                        >
                          {copy.dateLabel}
                        </FieldLabel>
                        <input
                          id="order-date"
                          name="date"
                          type="date"
                          /* min появляется только после сверки с клиентом (см. useTodayIso),
                             поэтому до гидрации атрибута нет и HTML с обоими концами сходится. */
                          min={minDate || undefined}
                          value={form.date}
                          onChange={update("date")}
                          aria-invalid={errors.date ? true : undefined}
                          aria-describedby={errors.date ? "order-date-error" : undefined}
                          className={fieldClass(Boolean(errors.date))}
                        />
                        <FieldError id="order-date-error" text={errors.date} />
                      </div>

                      {/* Время выдачи необязательное: назвал час — пекарня
                          держит этот слот и на выдаче ждёт именно к нему. */}
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="order-time" hint={copy.timeOptionalLabel}>
                          {copy.timeLabel}
                        </FieldLabel>
                        <input
                          id="order-time"
                          name="time"
                          type="time"
                          step={300}
                          value={form.time}
                          onChange={update("time")}
                          className={fieldClass(false)}
                        />
                      </div>

                      <div className="flex flex-col gap-2 sm:col-span-2">
                        <FieldLabel
                          htmlFor="order-portions"
                          hint={
                            option.portionsRequired ? copy.errorPortions : option.portionsHint
                          }
                        >
                          {option.portionsLabel}
                        </FieldLabel>
                        <input
                          id="order-portions"
                          name="portions"
                          type="text"
                          inputMode="text"
                          placeholder={option.portionsHint}
                          value={form.portions}
                          onChange={update("portions")}
                          aria-invalid={errors.portions ? true : undefined}
                          aria-describedby={
                            errors.portions ? "order-portions-error" : undefined
                          }
                          className={fieldClass(Boolean(errors.portions))}
                        />
                        <FieldError id="order-portions-error" text={errors.portions} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="order-message" hint={option.hint}>
                        {copy.messageLabel}
                      </FieldLabel>
                      <textarea
                        id="order-message"
                        name="message"
                        rows={4}
                        placeholder={option.placeholder}
                        value={form.message}
                        onChange={update("message")}
                        className={cn(fieldClass(false), "resize-none leading-relaxed")}
                      />
                    </div>

                    {/* Куда уходит заявка: текст один и тот же — гость выбирает
                        только приложение, в котором ему удобнее ответить. */}
                    <div className="flex flex-col gap-3">
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-ink)] uppercase">
                          {copy.messengerLabel}
                        </span>
                        <span className="text-xs text-[var(--wm-muted)]">
                          {copy.messengerHint}
                        </span>
                      </span>

                      <div className="flex flex-wrap items-center gap-3">
                        <MorphTabs
                          ariaLabel={copy.messengerLabel}
                          tabs={messengerTabs}
                          active={messenger}
                          onChange={setMessenger}
                          layoutId="order-messenger-pill"
                          size="sm"
                        />
                        <span className="text-xs leading-snug text-[var(--wm-muted)]">
                          {activeMessenger.hint}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex max-w-md flex-col gap-1.5">
                        <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                          {copy.submitNote}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                          {copy.windowLabel}
                        </p>
                      </div>

                      <div className="flex flex-col items-stretch gap-2 sm:items-end">
                        <MagneticButton
                          type="submit"
                          strength={16}
                          iconLeft={
                            <Send className="size-4" strokeWidth={1.9} aria-hidden="true" />
                          }
                          className="w-full sm:w-auto"
                        >
                          {option.submitLabel}
                        </MagneticButton>

                        {phone ? (
                          <a
                            href={toPhoneHref(phone.number)}
                            className="text-xs text-[var(--wm-muted)] underline decoration-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)] underline-offset-4 transition-colors hover:text-[var(--wm-accent)]"
                          >
                            {copy.callInsteadLabel}: {phone.number}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}



