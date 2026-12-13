"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЗАЯВКА В ПЕКАРНЮ — отключена по требованию (06.12.2026)
 * ══════════════════════════════════════════════════════════════════════════
 * Форма заявки и все поля сбора данных удалены: заказ принимается только
 * звонком по телефонам пекарни (+375 29 608-82-82 — заказы, +375 17 712-19-65
 * — наличие). Кнопки «Заказать» в шапке, первом экране, ассортименте и на
 * экране локации ведут на прямые tel:-ссылки.
 *
 * Провайдер оставлен пустой заглушкой: секции больше не открывают модалку,
 * а OrderProvider просто рендерит детей — состояние диалога не нужно.
 * ══════════════════════════════════════════════════════════════════════════
 */

import type { ReactNode } from "react";
import type { OrderScenario } from "@/types/teremok";

interface OrderController {
  /** Заглушка: форма заявки отключена, заказ — только звонком. */
  open: (scenario?: OrderScenario) => void;
  isOpen: boolean;
  scenario: OrderScenario;
}

const ORDER_CONTEXT: OrderController = {
  open: () => undefined,
  isOpen: false,
  scenario: "cake",
};

/** Возвращает пустую заглушку контроллера заявки (форма отключена). */
export function useOrder(): OrderController {
  return ORDER_CONTEXT;
}

/** Пустой провайдер: модалка больше не рендерится, children идут как есть. */
export function OrderProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
