import { describe, expect, test } from "bun:test";
import { mapCaktoStatus } from "./cakto.server";

describe("mapCaktoStatus", () => {
  test("only paid marks an order paid", () => {
    expect(mapCaktoStatus("paid")).toBe("paid");
    expect(mapCaktoStatus("waiting_payment")).toBeNull();
  });
  test("refunds and chargebacks withdraw the sale", () => {
    expect(mapCaktoStatus("refunded")).toBe("refunded");
    expect(mapCaktoStatus("chargedback")).toBe("refunded");
  });
  test("declined card stays unpaid", () => {
    expect(mapCaktoStatus("refused")).toBe("declined");
  });
});
