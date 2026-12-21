import { describe, expect, it } from "vitest";
import { resolveLimit } from "./limits";

describe("resolveLimit", () => {
  it("is null for no limit and for an empty or invalid custom max", () => {
    expect(resolveLimit({ id: "none" })).toBeNull();
    expect(resolveLimit({ id: "custom", unit: "words", max: "" })).toBeNull();
    expect(resolveLimit({ id: "custom", unit: "words", max: -5 })).toBeNull();
  });

  it("uses preset values", () => {
    expect(resolveLimit({ id: "x-post", unit: "words", max: 1 })).toEqual({ unit: "characters", max: 280 });
  });

  it("floors custom limits and defaults the unit to words", () => {
    expect(resolveLimit({ id: "custom", unit: "bogus", max: "99.7" })).toEqual({ unit: "words", max: 99 });
    expect(resolveLimit({ id: "custom", unit: "characters", max: 50 })).toEqual({ unit: "characters", max: 50 });
  });
});
