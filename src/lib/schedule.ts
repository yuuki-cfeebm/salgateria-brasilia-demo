/**
 * Agenda de encomendas: datas e horários válidos no fuso da loja.
 *
 * Tudo é calculado em "horário de parede" da loja (ex: 14:00 em São Paulo),
 * representado como milissegundos de uma data UTC com os mesmos números.
 * Assim a comparação não depende do fuso do celular do cliente.
 */
import type { EncomendaStoreConfig } from "@/types";

type ScheduleConfig = Pick<EncomendaStoreConfig, "openingHours" | "timezone" | "orders">;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const WEEKDAYS_PLURAL = ["aos domingos", "às segundas", "às terças", "às quartas", "às quintas", "às sextas", "aos sábados"];

const pad = (n: number) => String(n).padStart(2, "0");
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const fromMinutes = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

/** "Agora" no fuso da loja, como ms de parede */
export function nowWallMs(timezone: string, date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
}

/** "2026-12-14" → ms de parede à meia-noite */
const dateKeyToMs = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const msToDateKey = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};
const isDateKey = (key: string) => /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(dateKeyToMs(key));

export const todayKey = (config: Pick<ScheduleConfig, "timezone">, now = new Date()) =>
  msToDateKey(nowWallMs(config.timezone, now));

/** Horário de funcionamento de uma data (em minutos) ou null se fechado/bloqueado */
function hoursOn(config: ScheduleConfig, dateKey: string): { open: number; close: number } | null {
  if (config.orders.blockedDates.includes(dateKey)) return null;
  const day = config.openingHours[new Date(dateKeyToMs(dateKey)).getUTCDay()];
  if (!day || "closed" in day) return null;
  const open = toMinutes(day.open);
  let close = toMinutes(day.close);
  if (close <= open) close = 24 * 60; // turno que vira a madrugada: aceita até meia-noite
  return { open, close };
}

/** Horários disponíveis para retirada/entrega em uma data, respeitando a antecedência */
export function slotsFor(config: ScheduleConfig, dateKey: string, now = new Date()): string[] {
  if (!isDateKey(dateKey)) return [];
  const hours = hoursOn(config, dateKey);
  if (!hours) return [];
  const earliest = nowWallMs(config.timezone, now) + config.orders.leadTimeHours * 60 * MINUTE;
  const base = dateKeyToMs(dateKey);
  const slots: string[] = [];
  for (let m = hours.open; m < hours.close; m += config.orders.slotMinutes) {
    if (base + m * MINUTE >= earliest) slots.push(fromMinutes(m));
  }
  return slots;
}

/** Limites para o <input type="date"> */
export function dateBounds(config: ScheduleConfig, now = new Date()) {
  const today = dateKeyToMs(todayKey(config, now));
  const max = msToDateKey(today + config.orders.maxDaysAhead * DAY);
  for (let i = 0; i <= config.orders.maxDaysAhead; i++) {
    const key = msToDateKey(today + i * DAY);
    if (slotsFor(config, key, now).length) return { min: key, max };
  }
  return { min: msToDateKey(today), max };
}

/** Retorna a mensagem de erro, ou null se a data/horário são válidos */
export function validateSchedule(config: ScheduleConfig, dateKey: string, time: string, now = new Date()): {
  date?: string;
  time?: string;
} {
  if (!dateKey || !isDateKey(dateKey)) return { date: "Escolha a data" };
  const { min, max } = dateBounds(config, now);
  if (dateKey < todayKey(config, now)) return { date: "Essa data já passou" };
  if (dateKey > max) return { date: `Aceitamos encomendas com até ${config.orders.maxDaysAhead} dias de antecedência` };
  if (config.orders.blockedDates.includes(dateKey)) return { date: "Não atendemos nessa data. Escolha outra." };
  if (!hoursOn(config, dateKey)) {
    const weekday = new Date(dateKeyToMs(dateKey)).getUTCDay();
    return { date: `Não abrimos ${WEEKDAYS_PLURAL[weekday]}. Escolha outra data.` };
  }
  const slots = slotsFor(config, dateKey, now);
  if (!slots.length) {
    return {
      date: `Encomendas precisam de ${config.orders.leadTimeHours}h de antecedência. Primeira data disponível: ${formatDateShort(min)}.`,
    };
  }
  if (!time) return { time: "Escolha o horário" };
  if (!slots.includes(time)) return { time: "Horário indisponível. Escolha outro." };
  return {};
}

/** "2026-12-14" → "seg, 14/12" */
export function formatDateShort(dateKey: string): string {
  const d = new Date(dateKeyToMs(dateKey));
  return `${WEEKDAYS_SHORT[d.getUTCDay()]}, ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
}

/** "sáb, 14/12 às 14:00" */
export const formatSchedule = (dateKey: string, time: string) => `${formatDateShort(dateKey)} às ${time}`;
