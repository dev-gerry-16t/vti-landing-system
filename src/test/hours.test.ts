import { describe, expect, it } from "vitest";

import { formatSpan, formatTime, openStatus, rowIndexFor, type HoursRow } from "@/lib/hours";

const hours: HoursRow[] = [
  {
    days: "Lunes a viernes",
    spans: [["09:00", "16:00"], ["17:00", "18:00"]],
    schemaDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  },
  { days: "Sábado", spans: [["09:00", "13:30"]], schemaDays: ["Saturday"] },
  { days: "Domingo", spans: [], schemaDays: ["Sunday"] },
];

// La Ciudad de México está en UTC-6 todo el año.
const cdmx = (iso: string) => new Date(`${iso}-06:00`);

describe("formato del horario", () => {
  it("usa a.m. y p.m.", () => {
    expect(formatTime("09:00")).toBe("9:00 a.m.");
    expect(formatTime("13:30")).toBe("1:30 p.m.");
    expect(formatTime("12:00")).toBe("12:00 p.m.");
    expect(formatSpan(["17:00", "18:00"])).toBe("5:00 p.m. – 6:00 p.m.");
  });
});

describe("openStatus", () => {
  it("abierto entre semana", () => {
    expect(openStatus(hours, cdmx("2026-12-15T10:00:00"))).toEqual({
      open: true,
      text: "Abierto ahora · cierra a las 4:00 p.m.",
    });
  });

  it("cerrado a la hora de comida, abre a las 5", () => {
    expect(openStatus(hours, cdmx("2026-12-15T16:30:00")).text).toBe("Cerrado · abre hoy a las 5:00 p.m.");
  });

  it("viernes en la noche abre el sábado", () => {
    expect(openStatus(hours, cdmx("2026-12-18T19:00:00")).text).toBe("Cerrado · abre mañana a las 9:00 a.m.");
  });

  it("sábado en la tarde abre el lunes", () => {
    expect(openStatus(hours, cdmx("2026-12-19T14:00:00")).text).toBe("Cerrado · abre el lunes a las 9:00 a.m.");
  });

  it("resalta la fila del día", () => {
    expect(rowIndexFor(hours, 0)).toBe(2);
    expect(rowIndexFor(hours, 3)).toBe(0);
    expect(rowIndexFor(hours, 6)).toBe(1);
  });
});
