import type { StoreConfig } from "@/types";

export type StoreStatus = { open: boolean; label: string };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Dia da semana (0–6) e minutos desde 00:00 no fuso da loja */
function nowInTimezone(timezone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return { day: days.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function todayIndex(config: StoreConfig): number {
  return nowInTimezone(config.timezone).day;
}

export function getStoreStatus(config: StoreConfig, date = new Date()): StoreStatus {
  if (config.forceOpen) return { open: true, label: "Aberto agora" };

  const { day, minutes } = nowInTimezone(config.timezone, date);
  const hours = config.openingHours;

  // Turno de ontem que atravessa a meia-noite (ex: sexta 18:00–01:00)
  const yesterday = hours[(day + 6) % 7];
  if (yesterday && !("closed" in yesterday)) {
    const o = toMinutes(yesterday.open);
    const c = toMinutes(yesterday.close);
    if (c < o && minutes < c) return { open: true, label: "Aberto agora" };
  }

  const today = hours[day];
  if (today && !("closed" in today)) {
    const o = toMinutes(today.open);
    const c = toMinutes(today.close);
    const open = c < o ? minutes >= o : minutes >= o && minutes < c;
    if (open) return { open: true, label: "Aberto agora" };
    if (minutes < o) return { open: false, label: `Fechado · abre às ${today.open}` };
  }

  // Próximo dia com expediente
  for (let i = 1; i <= 7; i++) {
    const next = hours[(day + i) % 7];
    if (next && !("closed" in next)) {
      const when = i === 1 ? "amanhã" : next.label.toLowerCase();
      return { open: false, label: `Fechado · abre ${when} às ${next.open}` };
    }
  }
  return { open: false, label: "Fechado" };
}
