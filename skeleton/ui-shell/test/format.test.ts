import { describe, expect, it } from "vitest";
import { figure, severityBand, shortSha, whole } from "../src/format";

describe("format", () => {
  it("figure keeps one decimal at most", () => {
    expect(figure(450.378919)).toBe("450.4");
    expect(figure(38.0)).toBe("38");
    expect(figure(-0.01)).toBe("0");
  });

  it("whole drops the decimal", () => {
    expect(whole(38.0)).toBe("38");
    expect(whole(-0.2)).toBe("0");
  });

  it("severityBand honours the four boundaries", () => {
    expect(severityBand(0.85)).toBe("critical");
    expect(severityBand(0.6)).toBe("severe");
    expect(severityBand(0.35)).toBe("moderate");
    expect(severityBand(0.349999)).toBe("slight");
    expect(severityBand(0)).toBe("slight");
  });

  it("shortSha takes the first 7 characters", () => {
    expect(shortSha("049ae8e3abcdef")).toBe("049ae8e");
    expect(shortSha("abc")).toBe("abc");
  });
});
