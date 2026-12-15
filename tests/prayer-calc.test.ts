import { describe, expect, it } from "vitest";
import {
  calculateDailySchedule,
  formatPrayerTime,
  getHijriDate,
  getNextPrayer,
  getQiblaInfo,
  getTzLabel,
} from "@/lib/prayer-calc";

describe("prayer-calc", () => {
  const jakartaLat = -6.1754;
  const jakartaLng = 106.8272;
  const sampleDate = new Date("2026-06-15T05:00:00Z");

  it("calculates ordered daily schedule for Jakarta under Kemenag RI", () => {
    const sched = calculateDailySchedule(
      jakartaLat,
      jakartaLng,
      sampleDate,
      "Asia/Jakarta",
      { method: "kemenag", madhab: "shafi" }
    );

    expect(sched.imsak.getTime()).toBeLessThan(sched.subuh.getTime());
    expect(sched.subuh.getTime()).toBeLessThan(sched.terbit.getTime());
    expect(sched.terbit.getTime()).toBeLessThan(sched.dhuha.getTime());
    expect(sched.dhuha.getTime()).toBeLessThan(sched.dzuhur.getTime());
    expect(sched.dzuhur.getTime()).toBeLessThan(sched.ashar.getTime());
    expect(sched.ashar.getTime()).toBeLessThan(sched.maghrib.getTime());
    expect(sched.maghrib.getTime()).toBeLessThan(sched.isya.getTime());
  });

  it("produces earlier Fajr under Kemenag (20 deg) than Muhammadiyah (18 deg)", () => {
    const kemenag = calculateDailySchedule(
      jakartaLat,
      jakartaLng,
      sampleDate,
      "Asia/Jakarta",
      { method: "kemenag", madhab: "shafi" }
    );
    const muhammadiyah = calculateDailySchedule(
      jakartaLat,
      jakartaLng,
      sampleDate,
      "Asia/Jakarta",
      { method: "muhammadiyah", madhab: "shafi" }
    );

    expect(kemenag.subuh.getTime()).toBeLessThan(muhammadiyah.subuh.getTime());
  });

  it("computes Hanafi Asr later than Shafi Asr", () => {
    const shafi = calculateDailySchedule(
      jakartaLat,
      jakartaLng,
      sampleDate,
      "Asia/Jakarta",
      { method: "kemenag", madhab: "shafi" }
    );
    const hanafi = calculateDailySchedule(
      jakartaLat,
      jakartaLng,
      sampleDate,
      "Asia/Jakarta",
      { method: "kemenag", madhab: "hanafi" }
    );

    expect(hanafi.ashar.getTime()).toBeGreaterThan(shafi.ashar.getTime());
  });

  it("computes Jakarta Qibla bearing around 295 deg (Barat Laut)", () => {
    const qibla = getQiblaInfo(jakartaLat, jakartaLng);
    expect(qibla.bearing).toBeGreaterThan(290);
    expect(qibla.bearing).toBeLessThan(300);
    expect(qibla.cardinal).toBe("Barat Laut");
    expect(qibla.distanceKm).toBeGreaterThan(7800);
  });

  it("applies Hijri offset days clamped within -2..+2", () => {
    const base = getHijriDate(new Date("2026-06-15T12:00:00Z"), 0);
    const plus1 = getHijriDate(new Date("2026-06-15T12:00:00Z"), 1);
    const extreme = getHijriDate(new Date("2026-06-15T12:00:00Z"), 99);
    const plus2 = getHijriDate(new Date("2026-06-15T12:00:00Z"), 2);

    expect(base.formatted).not.toBe(plus1.formatted);
    expect(extreme.formatted).toBe(plus2.formatted);
  });

  it("formats Indonesian timezone labels and returns next prayer", () => {
    expect(getTzLabel("Asia/Jakarta")).toBe("WIB");
    expect(getTzLabel("Asia/Makassar")).toBe("WITA");
    expect(getTzLabel("Asia/Jayapura")).toBe("WIT");

    const sched = calculateDailySchedule(jakartaLat, jakartaLng, sampleDate, "Asia/Jakarta");
    expect(formatPrayerTime(sched.dzuhur, "Asia/Jakarta")).toMatch(/^\d{2}:\d{2}$/);

    const next = getNextPrayer(jakartaLat, jakartaLng, sampleDate, "Asia/Jakarta");
    expect(next.remainingMs).toBeGreaterThan(0);
    expect(next.formattedCountdown).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });
});
