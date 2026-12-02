"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЗАЯВКА В «ТЕРЕМОК» — провайдер модалки + сам диалог
 * ══════════════════════════════════════════════════════════════════════════
 * Кнопки «Забронировать», «Заказать торт», «Подобрать материалы» и кнопки
 * экрана локации ведут в один диалог: `BookingProvider` держит его состояние
 * на уровне layout, а любая секция открывает нужным сценарием —
 * `useBooking().open("bar")`. Сценарий перекрашивает модалку в палитру своего
 * мира (те же `--wm-*`, что у секций), поэтому заявка выглядит как мир, куда
 * человек идёт.
 *
 * Даты — только через эффект. `new Date()` внутри клиентского рендера Next 16
 * на cacheComponents признаёт нестабильным значением prerender, поэтому
 * минимальная дата заявки появляется после mount: до первой сверки у поля нет
 * `min`, и серверный HTML с клиентским не расходится.
 *
 * Сервера у сайта-визитки нет: заявка не улетает в API, а показывается
 * готовой сводкой с кнопкой «Позвонить сейчас» — честно и полезно гостю.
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
import { Check, PhoneCall, Send, TriangleAlert, X } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { MorphTabs, type MorphTabItem } from "@/components/motion/MorphTabs";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { useLockBodyScroll } from "@/lib/hooks/useLockBodyScroll";
import { useTodayIso } from "@/lib/hooks/useTodayIso";
import {
  BOOKING_OPTION_BY_ID,
  BOOKING_OPTIONS,
  COMPLEX,
  DIRECTION_BY_ID,
  SECTION_COPY,
} from "@/data/teremok";
import {
  cn,
  formatDateRu,
  formatPhoneRu,
  isValidPhoneBy,
  pickPhone,
  toPhoneHref,
  worldVars,
} from "@/lib/utils";
import type { BookingOption, BookingScenario } from "@/types/teremok";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Сценарии, где дата обязательна: зал и бар держат дату до созвона. */
const DATE_REQUIRED: readonly BookingScenario[] = ["banquet", "bar"];

/** Посадка без рассадки: за этим диапазоном гостей нужен разговор с залом. */
const GUESTS_MIN = 1;
const GUESTS_MAX = 120;

/** Фокусные элементы диалога — по ним ходит трап клавиатуры. */
const FOCUSABLE_SELECTOR =
  "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";

interface BookingController {
  /** Открыть диалог; без аргумента — сценарий по умолчанию (банкетный зал). */
  open: (scenario?: BookingScenario) => void;
  isOpen: boolean;
  scenario: BookingScenario;
}

const BookingContext = createContext<BookingController>({
  open: () => undefined,
  isOpen: false,
  scenario: "banquet",
});

/** Открыть заявку из любой секции: `const { open } = useBooking()`. */
export function useBooking(): BookingController {
  return useContext(BookingContext);
}

/**
 * Держит состояние диалога над всей страницей: шапка, первый экран, карточки
 * миров и экран локации открывают одну и ту же модалку, а не свою копию.
 */
export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scenario, setScenario] = useState<BookingScenario>("banquet");

  const open = useCallback((next?: BookingScenario) => {
    if (next) setScenario(next);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<BookingController>(
    () => ({ open, isOpen, scenario }),
    [open, isOpen, scenario],
  );

  return (
    <BookingContext.Provider value={value}>
      {children}
      <BookingModal
        scenario={scenario}
        open={isOpen}
        onClose={close}
        onScenarioChange={setScenario}
      />
    </BookingContext.Provider>
  );
}

/** Поля заявки: всё в одном объекте, чтобы сброс был одной строкой. */
interface BookingForm {
  name: string;
  phone: string;
  date: string;
  guests: string;
  message: string;
}

type FieldKey = keyof BookingForm;
type FormErrors = Partial<Record<FieldKey, string>>;
type BookingCopy = typeof SECTION_COPY.booking;

const EMPTY_FORM: BookingForm = {
  name: "",
  phone: "",
  date: "",
  guests: "",
  message: "",
};

/**
 * Проверка заявки. Даты сравниваем строками ISO: лексикографический порядок
 * у «ГГГГ-ММ-ДД» совпадает с хронологическим, поэтому время не разбираем.
 */
function validateForm(
  form: BookingForm,
  scenario: BookingScenario,
  minDate: string,
  copy: BookingCopy,
): FormErrors {
  const errors: FormErrors = {};

  if (form.name.trim().length < 2) errors.name = copy.errorName;
  if (!isValidPhoneBy(form.phone)) errors.phone = copy.errorPhone;

  if (!form.date) {
    if (DATE_REQUIRED.includes(scenario)) errors.date = copy.errorDate;
  } else if (minDate && form.date < minDate) {
    errors.date = copy.errorDatePast;
  }

  if (form.guests) {
    const guests = Number.parseInt(form.guests, 10);
    if (Number.isNaN(guests) || guests < GUESTS_MIN || guests > GUESTS_MAX) {
      errors.guests = copy.errorGuests;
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
function BookingModal({
  scenario,
  open,
  onClose,
  onScenarioChange,
}: {
  scenario: BookingScenario;
  open: boolean;
  onClose: () => void;
  onScenarioChange: (scenario: BookingScenario) => void;
}) {
  const reducedMotion = useReducedMotion() ?? false;
  const copy = SECTION_COPY.booking;
  const option: BookingOption = BOOKING_OPTION_BY_ID[scenario];
  const phone = pickPhone(COMPLEX.phones, option.phone);

  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sent, setSent] = useState(false);

  /* «Сегодня» приходит извне через useSyncExternalStore: new Date() внутри
     клиентского рендера Next 16 признаёт нестабильным значением prerender. */
  const minDate = useTodayIso(COMPLEX.timezone);


  /* Смена сценария перекрашивает модалку и снимает ошибку даты: в одних
     мирах дата обязательна (зал, бар), в других — подсказка. */
  const handleScenarioChange = useCallback(
    (next: BookingScenario) => {
      onScenarioChange(next);
      setErrors((current) => (current.date ? { ...current, date: undefined } : current));
    },
    [onScenarioChange],
  );

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  const reset = useCallback(() => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSent(false);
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

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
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

  /* Сценарий красит модалку палитрой своего мира: те же переменные --wm-*. */
  const world = scenario === "complex" ? null : DIRECTION_BY_ID[scenario];

  const tabs = useMemo<MorphTabItem<BookingScenario>[]>(
    () =>
      BOOKING_OPTIONS.map((item) => ({
        id: item.id,
        label: item.label,
        hint: item.hint,
        icon: <Icon name={item.icon} className="size-4" />,
      })),
    [],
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

    const nextErrors = validateForm(form, scenario, minDate, copy);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSent(true);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="booking-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.title}: ${option.label}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.36, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[210] bg-night-950/92 backdrop-blur-2xl"
        >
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
              style={world ? worldVars(world.palette) : undefined}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: EASE_OUT_EXPO }}
              className="palette-morph glass no-scrollbar max-h-[calc(100svh-3rem)] w-full max-w-[62rem] overflow-y-auto rounded-[1.9rem] shadow-[0_80px_200px_-60px_rgba(0,0,0,0.95)] outline-none"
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
                    key="booking-sent"
                    initial={{ opacity: 0, y: reducedMotion ? 0 : 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.2 : 0.5, ease: EASE_OUT_EXPO }}
                    className="flex flex-col gap-6 p-5 sm:p-7"
                  >
                    <div className="flex items-start gap-4">
                      <motion.span
                        initial={{ scale: reducedMotion ? 1 : 0.6, opacity: reducedMotion ? 0 : 1 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18 }}
                        className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]"
                      >
                        <Check className="size-7" aria-hidden="true" />
                      </motion.span>

                      <div className="flex flex-col gap-2">
                        <h3 className="text-xl leading-tight font-extrabold sm:text-2xl">
                          {copy.sentTitle}
                        </h3>
                        <p className="max-w-xl text-sm leading-relaxed text-[var(--wm-muted)] sm:text-base">
                          {copy.sentText}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="flex flex-col">
                        <span className="text-[0.62rem] font-semibold tracking-[0.26em] text-[var(--wm-muted)] uppercase">
                          {copy.sentScenarioLabel}
                        </span>
                        <div className="mt-2 flex flex-col">
                          <SummaryRow label={copy.sentScenarioLabel} value={option.label} />
                          <SummaryRow
                            label={copy.sentDateLabel}
                            value={form.date ? formatDateRu(form.date) : ""}
                          />
                          <SummaryRow label={copy.sentNameLabel} value={form.name.trim()} />
                          <SummaryRow label={copy.sentPhoneLabel} value={form.phone} />
                          <SummaryRow label={copy.sentGuestsLabel} value={form.guests} />
                          <SummaryRow label={copy.sentMessageLabel} value={form.message.trim()} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <span className="text-[0.62rem] font-semibold tracking-[0.26em] text-[var(--wm-muted)] uppercase">
                          {copy.sentChecklistLabel}
                        </span>
                        <ul className="flex flex-col gap-2.5">
                          {option.checklist.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-3 text-sm leading-snug text-[var(--wm-ink)]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[0.45rem] size-1.5 shrink-0 rotate-45 bg-[var(--wm-accent)]"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--wm-muted)] italic">
                          {copy.sentNote}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-5">
                      <MagneticButton
                        size="lg"
                        href={toPhoneHref(phone.number)}
                        iconLeft={<PhoneCall className="size-4" aria-hidden="true" />}
                        ariaLabel={`${copy.sentCallLabel}: ${phone.display}`}
                      >
                        {copy.sentCallLabel}: {phone.display}
                      </MagneticButton>
                      <MagneticButton variant="glass" onClick={reset}>
                        {copy.sentAgainLabel}
                      </MagneticButton>
                      <MagneticButton variant="outline" onClick={handleClose}>
                        {copy.sentCloseLabel}
                      </MagneticButton>
                    </div>
                  </motion.div>

                ) : (
                  <motion.form
                    key="booking-form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0, y: reducedMotion ? 0 : 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.2 : 0.5, ease: EASE_OUT_EXPO }}
                    className="flex flex-col gap-6 p-5 sm:p-7"
                  >
                    <div className="flex flex-col gap-3">
                      <span className="text-[0.62rem] font-semibold tracking-[0.26em] text-[var(--wm-muted)] uppercase">
                        {copy.scenariosLabel}
                      </span>
                      <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-1">
                        <MorphTabs
                          tabs={tabs}
                          active={scenario}
                          onChange={handleScenarioChange}
                          layoutId="booking-scenario-pill"
                          size="sm"
                          ariaLabel={copy.scenariosLabel}
                          className="w-max"
                        />
                      </div>
                      <p className="max-w-2xl text-xs leading-relaxed text-[var(--wm-muted)]">
                        {copy.description}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="booking-name">{copy.nameLabel}</FieldLabel>
                        <input
                          id="booking-name"
                          ref={nameRef}
                          name="name"
                          autoComplete="name"
                          required
                          value={form.name}
                          onChange={update("name")}
                          placeholder={copy.namePlaceholder}
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={errors.name ? "booking-name-error" : undefined}
                          className={fieldClass(Boolean(errors.name))}
                        />
                        <FieldError id="booking-name-error" text={errors.name} />
                      </div>

                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="booking-phone">{copy.phoneLabel}</FieldLabel>
                        <input
                          id="booking-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          required
                          value={form.phone}
                          onChange={update("phone")}
                          placeholder="+375 (__) ___-__-__"
                          aria-invalid={errors.phone ? true : undefined}
                          aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                          className={cn(fieldClass(Boolean(errors.phone)), "num")}
                        />
                        <FieldError id="booking-phone-error" text={errors.phone} />
                      </div>

                      <div className="flex flex-col gap-2">
                        <FieldLabel
                          htmlFor="booking-date"
                          hint={
                            DATE_REQUIRED.includes(scenario) ? undefined : copy.dateOptionalLabel
                          }
                        >
                          {copy.dateLabel}
                        </FieldLabel>
                        <input
                          id="booking-date"
                          name="date"
                          type="date"
                          min={minDate || undefined}
                          value={form.date}
                          onChange={update("date")}
                          required={DATE_REQUIRED.includes(scenario)}
                          aria-invalid={errors.date ? true : undefined}
                          aria-describedby={errors.date ? "booking-date-error" : undefined}
                          className={cn(fieldClass(Boolean(errors.date)), "num [color-scheme:dark]")}
                        />
                        <FieldError id="booking-date-error" text={errors.date} />
                      </div>

                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="booking-guests" hint={copy.guestsHint}>
                          {copy.guestsLabel}
                        </FieldLabel>
                        <input
                          id="booking-guests"
                          name="guests"
                          inputMode="numeric"
                          value={form.guests}
                          onChange={update("guests")}
                          placeholder={copy.guestsPlaceholder}
                          aria-invalid={errors.guests ? true : undefined}
                          aria-describedby={errors.guests ? "booking-guests-error" : undefined}
                          className={cn(fieldClass(Boolean(errors.guests)), "num")}
                        />
                        <FieldError id="booking-guests-error" text={errors.guests} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="booking-message">{copy.messageLabel}</FieldLabel>
                      <textarea
                        id="booking-message"
                        name="message"
                        rows={3}
                        maxLength={400}
                        value={form.message}
                        onChange={update("message")}
                        placeholder={option.placeholder}
                        className={cn(fieldClass(false), "resize-none leading-relaxed")}
                      />
                    </div>

                    <div className="flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-5">
                      <div className="flex flex-wrap items-center gap-4">
                        <MagneticButton
                          type="submit"
                          size="lg"
                          iconLeft={<Send className="size-4" aria-hidden="true" />}
                        >
                          {option.submitLabel}
                        </MagneticButton>
                        <span className="flex flex-wrap items-center gap-2 text-sm text-[var(--wm-muted)]">
                          {copy.callInsteadLabel}
                          <a
                            href={toPhoneHref(phone.number)}
                            className="num font-semibold text-[var(--wm-ink)] underline-offset-4 transition-colors hover:text-[var(--wm-accent)] hover:underline"
                          >
                            {phone.display}
                          </a>
                        </span>
                      </div>
                      <p className="flex flex-wrap items-center gap-2 text-xs leading-relaxed text-[var(--wm-muted)]">
                        <Icon name="clock" className="size-3.5 shrink-0 text-[var(--wm-accent)]" />
                        {copy.windowLabel}
                      </p>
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
