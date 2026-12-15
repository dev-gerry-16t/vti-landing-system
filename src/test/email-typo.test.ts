import { describe, expect, it } from "vitest";

import { suggestEmail } from "@/lib/email-typo";

describe("suggestEmail", () => {
  it.each([
    ["gerardo@hotnail.com", "gerardo@hotmail.com"],
    ["ana@gmial.com", "ana@gmail.com"],
    ["ana@gmail.con", "ana@gmail.com"],
    ["ana@gmail.co", "ana@gmail.com"],
    ["ana@gamil.com", "ana@gmail.com"],
    ["luis@outlok.com", "luis@outlook.com"],
    ["luis@hotmial.com", "luis@hotmail.com"],
    ["luis@yaho.com.mx", "luis@yahoo.com.mx"],
    ["luis@icloud.con", "luis@icloud.com"],
    [" Ana@GMAIL.CMO ", "ana@gmail.com"],
  ])("sugiere %s → %s", (input, expected) => {
    expect(suggestEmail(input)).toBe(expected);
  });

  it.each([
    "ana@gmail.com",
    "ana@hotmail.com.mx",
    "ana@outlook.es",
    "ana@mail.com",
    "ventas@valmarti.com.mx",
    "compras@quimicosdelnorte.mx",
    "ana@empresa.com",
    "sin-arroba",
    "",
  ])("no sugiere nada para %s", (input) => {
    expect(suggestEmail(input)).toBeNull();
  });
});
