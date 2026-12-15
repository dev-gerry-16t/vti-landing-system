/** Horario de la sucursal: formato para mostrarlo y estado de abierto o cerrado en hora de la Ciudad de México. */

export type HoursRow = {
  days: string;
  /** Tramos en formato de 24 h, por ejemplo ["09:00", "16:00"]. Vacío si ese día se cierra. */
  spans: readonly (readonly [string, string])[];
  /** Días en inglés, como los pide schema.org: "Monday"… */
  schemaDays: readonly string[];
};

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const WEEK_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;
export const BRANCH_TIME_ZONE = "America/Mexico_City";

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** "17:00" → "5:00 p.m." */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "a.m." : "p.m.";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** ["09:00", "16:00"] → "9:00 a.m. – 4:00 p.m." */
export const formatSpan = ([open, close]: readonly [string, string]) => `${formatTime(open)} – ${formatTime(close)}`;

/** Día de la semana (0 = domingo) y minuto del día en la zona de la sucursal. */
export function branchClock(date: Date, timeZone = BRANCH_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEK.indexOf(get("weekday") as (typeof WEEK)[number]),
    minute: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

const spansFor = (hours: readonly HoursRow[], day: number) =>
  hours.find((row) => row.schemaDays.includes(WEEK[day]))?.spans ?? [];

export const rowIndexFor = (hours: readonly HoursRow[], day: number) =>
  hours.findIndex((row) => row.schemaDays.includes(WEEK[day]));

/** "Abierto ahora · cierra a las 4:00 p.m." o "Cerrado · abre el lunes a las 9:00 a.m." */
export function openStatus(hours: readonly HoursRow[], date: Date, timeZone = BRANCH_TIME_ZONE) {
  const { day, minute } = branchClock(date, timeZone);
  const current = spansFor(hours, day).find(([o, c]) => minute >= minutes(o) && minute < minutes(c));
  if (current) return { open: true, text: `Abierto ahora · cierra a las ${formatTime(current[1])}` };

  for (let ahead = 0; ahead < 7; ahead++) {
    const d = (day + ahead) % 7;
    const next = spansFor(hours, d).find(([o]) => ahead > 0 || minutes(o) > minute);
    if (!next) continue;
    const when = ahead === 0 ? "hoy" : ahead === 1 ? "mañana" : `el ${WEEK_ES[d]}`;
    return { open: false, text: `Cerrado · abre ${when} a las ${formatTime(next[0])}` };
  }
  return { open: false, text: "Cerrado" };
}
