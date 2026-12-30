import { describe, expect, it } from "vitest";

import { daysText, validUntilText } from "@/lib/quote-validity";

describe("vigencia de la cotización", () => {
  it("dice los días en singular o plural", () => {
    expect(daysText(1)).toBe("1 día");
    expect(daysText(5)).toBe("5 días");
  });

  it("da la fecha de vencimiento en hora de México", () => {
    expect(validUntilText("2027-01-04T05:30:00Z")).toBe("Es válida hasta el 3 de enero.");
    expect(validUntilText("2027-01-03T18:00:00Z")).toBe("Es válida hasta el 3 de enero.");
  });

  it("sin fecha válida no dice nada", () => {
    expect(validUntilText("")).toBe("");
  });
});
