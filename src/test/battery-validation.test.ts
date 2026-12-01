import { describe, it, expect } from "vitest";
import {
  validYear,
  studentFormat,
  validCertificate,
  chargeLevel,
  eventOccurs,
  sessionValid,
  rentalDays,
} from "@/features/battery/validation";
describe("Specified battery numeric rules", () => {
  it("N-01 accepts only current KST year through current year plus six", () => {
    const now = new Date("2026-12-31T15:00:00Z");
    expect(validYear(2026, now)).toBe(false);
    expect(validYear(2027, now)).toBe(true);
    expect(validYear(2033, now)).toBe(true);
    expect(validYear(2034, now)).toBe(false);
  });
  it("N-03 enforces eight-digit IDs and eight-character passwords", () => {
    expect(studentFormat("1234567", "12345678")).toBe(false);
    expect(studentFormat("123456789", "12345678")).toBe(false);
    expect(studentFormat("12345678", "1234567")).toBe(false);
    expect(studentFormat("12345678", "12345678")).toBe(true);
  });
  it("N-03 accepts exactly five MB and rejects the next byte", () => {
    expect(validCertificate(5242880, "application/pdf")).toBe(true);
    expect(validCertificate(5242881, "application/pdf")).toBe(false);
    expect(validCertificate(1, "image/jpeg")).toBe(true);
    expect(validCertificate(1, "image/png")).toBe(true);
    expect(validCertificate(0, "application/pdf")).toBe(false);
    expect(validCertificate(1, "text/plain")).toBe(false);
  });
  it("N-07 charging counts whole minutes without time scaling", () => {
    const start = "2026-01-01T00:00:00Z";
    expect(chargeLevel(0, start, "2026-01-01T00:09:59Z", 10)).toBe(90);
    expect(chargeLevel(0, start, "2026-01-01T00:10:00Z", 10)).toBe(100);
  });
  it("N-08 determinations use a strict less-than probability boundary", () => {
    expect(eventOccurs(5, 4.999)).toBe(true);
    expect(eventOccurs(5, 5)).toBe(false);
    expect(eventOccurs(3, 3)).toBe(false);
    expect(eventOccurs(90, 90)).toBe(false);
    for (let i = 0; i < 100; i++) {
      expect(eventOccurs(0, i)).toBe(false);
      expect(eventOccurs(100, i)).toBe(true);
    }
  });
  it("N-16 helper keeps the exact sixty-minute real-time boundary", () => {
    const start = "2026-01-01T00:00:00Z";
    expect(sessionValid(start, "2026-01-01T00:59:59Z")).toBe(true);
    expect(sessionValid(start, "2026-01-01T01:00:00Z")).toBe(false);
  });
  it("Rental day calculation floors elapsed scaled time", () => {
    const start = "2026-01-01T00:00:00Z";
    expect(rentalDays(start, "2026-01-08T23:59:59Z", 1)).toBe(7);
    expect(rentalDays(start, "2026-01-09T00:00:00Z", 1)).toBe(8);
    expect(rentalDays(start, "2026-01-01T00:01:00Z", 1440)).toBe(1);
  });
});
