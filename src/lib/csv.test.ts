import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "./csv";

describe("customer CSV exports", () => {
  it("prevents spreadsheet formulas in customer fields", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell(" +1 555")).toBe(`"' +1 555"`);
    expect(csvCell("@cmd")).toBe(`"'@cmd"`);
  });
  it("keeps commas inside one cell", () => {
    expect(toCsv([["Smith, Ann", null]])).toBe(`"Smith, Ann",""`);
  });
});
