import { describe, expect, it } from "vitest";
import { format, parseISO } from "date-fns";
import { BASE_PLAN_SEED_KEY, basePlanSessions } from "@/lib/training/base-plan";
import { COUCH_PLAN_SEED_KEY, couchPlanSessions } from "@/lib/training/couch-plan";
import { OWNER_SEED_KEY, seedPhases, seedPlannedSessions } from "@/lib/training/seed-data";
import { addDaysStr } from "@/lib/training/dates";

const dow = (d: string) => format(parseISO(d), "EEE");
const weeks = Array.from({ length: 8 }, (_, i) => addDaysStr("2027-01-04", i * 7));
const inWeek = (monday: string) => basePlanSessions.filter((s) => s.session_date >= monday && s.session_date <= addDaysStr(monday, 6));
const minutes = (monday: string, type?: string) =>
  inWeek(monday)
    .filter((s) => !type || s.activity_type === type)
    .reduce((sum, s) => sum + (s.planned_duration_seconds ?? 0) / 60, 0);

describe("Base I plan pack", () => {
  it("starts the day after the couch plan ends and finishes with the phase", () => {
    const dates = basePlanSessions.map((s) => s.session_date).sort();
    const couchEnd = couchPlanSessions.map((s) => s.session_date).sort().at(-1)!;
    expect(dates[0]).toBe(addDaysStr(couchEnd, 1));
    expect(dates.at(-1)).toBe(seedPhases.find((p) => p.name === "Base I")!.end_date);
  });

  it("has its own marker and never collides with earlier seed keys", () => {
    expect(new Set([OWNER_SEED_KEY, COUCH_PLAN_SEED_KEY, BASE_PLAN_SEED_KEY]).size).toBe(3);
    const keys = [...seedPlannedSessions, ...couchPlanSessions, ...basePlanSessions].map((s) => s.seed_key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("repeats one weekly shape", () => {
    for (const monday of weeks) {
      expect(inWeek(monday).map((s) => `${dow(s.session_date)}:${s.activity_type}`)).toEqual([
        "Mon:rest", "Tue:bike", "Wed:swim", "Wed:strength", "Thu:run", "Fri:swim", "Sat:bike", "Sun:run",
      ]);
    }
  });

  it("matches the weekly totals in docs/base-1.md: build weeks at 4–6 h, recovery weeks lower", () => {
    expect(weeks.map((w) => minutes(w))).toEqual([245, 265, 290, 210, 295, 320, 340, 235]);
  });

  it("builds run time by at most 5 minutes over the previous peak and caps a run at 40", () => {
    const totals = weeks.map((w) => minutes(w, "run"));
    let peak = 50;
    for (const t of totals) {
      expect(t).toBeLessThanOrEqual(peak + 5);
      peak = Math.max(peak, t);
    }
    const runs = basePlanSessions.filter((s) => s.activity_type === "run");
    expect(Math.max(...runs.map((r) => r.planned_duration_seconds! / 60))).toBe(40);
    expect(runs.every((r) => r.description!.includes("Knee check"))).toBe(true);
  });

  it("fits the form's limits, and ride structures add up to the planned time", () => {
    for (const s of basePlanSessions) {
      expect(s.description!.length).toBeLessThanOrEqual(2000);
      expect(s.title.length).toBeLessThanOrEqual(160);
      if (s.activity_type === "bike") {
        expect(s.structured_workout!.steps.reduce((sum, x) => sum + x.duration_seconds, 0)).toBe(s.planned_duration_seconds);
      }
    }
  });
});
