import { addDaysStr } from "./dates";
import { rest, saturdayBike, tuesdayBike, type SeedSession } from "./seed-data";

/**
 * Base I (Mon Jan 4 – Sun Feb 28, 2027): eight weeks, two blocks of three
 * build weeks and one recovery week, inside the phase's 4–6 h target.
 *
 * Jan 1–3 belongs to the last week of Operation Get Off the Couch
 * (couch-plan.ts). This pack was written before the athlete's most recent
 * workouts were logged, so it starts below the biggest December week and relies
 * on effort and on the swim tests rather than on assumed fitness.
 *
 * Applied on request by `applyBasePlan` (src/lib/data/seed.ts) under its own
 * seed key; nothing already logged or edited is ever changed.
 */
export const BASE_PLAN_SEED_KEY = "owner-ironman-california-2027-base-1-v1";

const min = (m: number) => m * 60;

const KNEE_CHECK =
  "Knee check, 0–10: 2 or less and quiet by next morning = carry on. 3–4, or still sore next morning = shorten it, add walk breaks, no progression. 5+, sharp, or a limp = stop, swap in a swim or ride, and get it looked at if it lingers.";

const FUEL = "Practice fueling: 30–60 g of carbohydrate per hour plus fluids, starting in the first 20 minutes. Note what you had and how your stomach took it.";

const AEROBIC_CHECK =
  "Aerobic check: for the last 20 min of the easy block, hold one steady RPE 4 effort. Log average heart rate and power for those 20 minutes if you have them.";

function session(
  date: string,
  activity_type: "swim" | "run" | "strength",
  title: string,
  minutes: number,
  description: string,
): SeedSession {
  return {
    seed_key: `plan:${date}:${activity_type}`,
    session_date: date,
    activity_type,
    title,
    description,
    planned_duration_seconds: min(minutes),
    planned_duration_max_seconds: null,
    is_indoor: null,
    structured_workout: null,
  };
}

const mainSwim = (date: string, title: string, minutes: number, set: string) =>
  session(date, "swim", title, minutes, `${set} Log the total distance and time so pace shows up.`);

const EASY_SWIMS = {
  20: "200 easy, 4×50 drill, 3×100 easy, 15 s rest between reps (700 yd).",
  25: "200 easy, 6×50 drill, 4×100 easy, 15 s rest between reps (900 yd).",
  30: "200 easy, 6×50 drill, 6×100 easy, 15 s rest between reps (1,100 yd).",
} as const;

const easySwim = (date: string, minutes: keyof typeof EASY_SWIMS) =>
  session(
    date,
    "swim",
    "Easy technique swim",
    minutes,
    `${EASY_SWIMS[minutes]} RPE 2–3: long, relaxed strokes, not a workout. This is the first session to drop if you are tired or short on time. Log the total distance and time so pace shows up.`,
  );

const strength = (date: string, minutes: number, rounds: string) =>
  session(
    date,
    "strength",
    "Strength — legs and hips",
    minutes,
    `${rounds} Pick 5–6: split squat or step-up, glute bridge or hip thrust, single-leg Romanian deadlift, calf raise, side plank, banded side-step. Slow and controlled, stop 2–3 reps short of failure. Anything that pinches the knee: swap it. Do it after the swim.`,
  );

const thursdayRun = (date: string, minutes: number, note = "") =>
  session(
    date,
    "run",
    "Aerobic run/walk",
    minutes,
    `${minutes} min, easy. Walk 1 min every 8–10 min, or sooner if the knee asks. Go by effort, not pace: RPE 3–4, full sentences. ${note ? `${note} ` : ""}${KNEE_CHECK}`,
  );

const sundayRun = (date: string, minutes: number) =>
  session(
    date,
    "run",
    "Easy run/walk on tired legs",
    minutes,
    `${minutes} min, very easy (RPE 3) the morning after the long ride. If the knee is above 3/10 or you are flat, swap it for a 20–25 min easy swim and log that instead. ${KNEE_CHECK}`,
  );

// Written out week by week so each one can be read and edited as a coach would.
const MON = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08", "2027-02-15", "2027-02-22"] as const;
const at = (week: number, offset: number) => addDaysStr(MON[week - 1], offset);
const [TUE, WED, THU, FRI, SAT, SUN] = [1, 2, 3, 4, 5, 6];

export const basePlanSessions: SeedSession[] = [
  // ── Week 1 · Jan 4–10 · build ────────────────────────────────────────────
  rest(at(1, 0), "Rest. Before the block starts, log your December workouts. If the knee was 3/10 or worse, or you missed most of the last two weeks, repeat this week before moving to week 2."),
  tuesdayBike(at(1, TUE), 45, AEROBIC_CHECK),
  mainSwim(at(1, WED), "Swim — 6×100 steady", 30, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 6×100, 20 s rest, about 5 s per 100 slower than your December CSS pace. No CSS test yet? Swim them at RPE 5, same split every rep. Cool-down 100 (1,100 yd)."),
  strength(at(1, WED), 20, "2 rounds."),
  thursdayRun(at(1, THU), 30),
  easySwim(at(1, FRI), 25),
  saturdayBike(at(1, SAT), 75),
  sundayRun(at(1, SUN), 20),

  // ── Week 2 · Jan 11–17 · build ───────────────────────────────────────────
  rest(at(2, 0), "Rest. A short walk and a sauna are fine."),
  tuesdayBike(at(2, TUE), 45),
  mainSwim(at(2, WED), "Swim — 4×200 aerobic", 35, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 4×200 at RPE 4, 30 s rest, holding the last one as smooth as the first. Cool-down 100 (1,300 yd)."),
  strength(at(2, WED), 20, "3 rounds."),
  thursdayRun(at(2, THU), 30),
  easySwim(at(2, FRI), 25),
  saturdayBike(at(2, SAT), 85, FUEL),
  sundayRun(at(2, SUN), 25),

  // ── Week 3 · Jan 18–24 · build ───────────────────────────────────────────
  rest(at(3, 0), "Rest. A short walk and a sauna are fine."),
  tuesdayBike(at(3, TUE), 50),
  mainSwim(at(3, WED), "Swim — 8×100 steady", 35, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 8×100, 15 s rest, about 5 s per 100 slower than CSS pace (or RPE 5). Cool-down 100 (1,300 yd)."),
  strength(at(3, WED), 20, "3 rounds."),
  thursdayRun(at(3, THU), 35),
  easySwim(at(3, FRI), 30),
  saturdayBike(at(3, SAT), 95, FUEL),
  sundayRun(at(3, SUN), 25),

  // ── Week 4 · Jan 25–31 · recovery ────────────────────────────────────────
  rest(at(4, 0), "Rest. Recovery week: sleep is the workout."),
  tuesdayBike(at(4, TUE), 35, "Recovery week."),
  mainSwim(at(4, WED), "Swim — easy technique", 30, "Recovery week. Warm-up 200 easy, 8×50 drill/swim, 15 s rest. Main: 4×100 easy, 20 s rest. Cool-down 100 (1,100 yd)."),
  strength(at(4, WED), 15, "2 rounds, light (recovery week)."),
  thursdayRun(at(4, THU), 25, "Recovery week: keep it relaxed."),
  easySwim(at(4, FRI), 20),
  saturdayBike(at(4, SAT), 65, "Recovery week."),
  sundayRun(at(4, SUN), 20),

  // ── Week 5 · Feb 1–7 · build ─────────────────────────────────────────────
  rest(at(5, 0), "Rest. Halfway check: if the knee is not quiet, repeat week 3 instead of moving on."),
  tuesdayBike(at(5, TUE), 50),
  mainSwim(at(5, WED), "Swim — 2×400 aerobic", 35, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 2×400 at RPE 4, 45 s rest, second one no slower than the first. Cool-down 100 (1,300 yd)."),
  strength(at(5, WED), 20, "3 rounds."),
  thursdayRun(at(5, THU), 35),
  easySwim(at(5, FRI), 30),
  saturdayBike(at(5, SAT), 100, FUEL),
  sundayRun(at(5, SUN), 25),

  // ── Week 6 · Feb 8–14 · build ────────────────────────────────────────────
  rest(at(6, 0), "Rest. A short walk and a sauna are fine."),
  tuesdayBike(at(6, TUE), 55),
  mainSwim(at(6, WED), "Swim — 10×100 steady", 40, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 10×100, 15 s rest, about 5 s per 100 slower than CSS pace (or RPE 5). Cool-down 50 (1,450 yd)."),
  strength(at(6, WED), 20, "3 rounds."),
  thursdayRun(at(6, THU), 40, "Longest planned run so far. Only do the full 40 if last week's runs left the knee at 2 or less; otherwise stay at 35."),
  easySwim(at(6, FRI), 30),
  saturdayBike(at(6, SAT), 110, FUEL),
  sundayRun(at(6, SUN), 25),

  // ── Week 7 · Feb 15–21 · build, biggest week of the phase ────────────────
  rest(at(7, 0), "Rest. Biggest week of the phase ahead: sleep and eat for it."),
  tuesdayBike(at(7, TUE), 60),
  mainSwim(at(7, WED), "Swim — 1,000 continuous", 40, "Warm-up 200 easy, 4×50 drill, 15 s rest. Main: 1,000 without stopping at RPE 4. Even pace is the goal, not speed. Time it. Cool-down 100 (1,500 yd)."),
  strength(at(7, WED), 20, "2 rounds."),
  thursdayRun(at(7, THU), 40),
  easySwim(at(7, FRI), 30),
  saturdayBike(at(7, SAT), 120, `Two hours: the big one of the phase. ${FUEL}`),
  sundayRun(at(7, SUN), 30),

  // ── Week 8 · Feb 22–28 · recovery and re-test ────────────────────────────
  rest(at(8, 0), "Rest. Recovery week, with two check-ins to set up Base II."),
  tuesdayBike(at(8, TUE), 40, `Recovery week. ${AEROBIC_CHECK} Compare with January 5: more power, or a lower heart rate, at the same effort is the win.`),
  mainSwim(at(8, WED), "Swim — CSS re-test (400 + 200)", 30, "Warm-up 200 easy, 2×50 building. Then 400 as fast as you can hold evenly: time it. Rest 4 min. Then 200 the same way: time it. Cool-down 100 (1,000 yd). CSS pace per 100yd = (400 time − 200 time) ÷ 2. Compare with December."),
  strength(at(8, WED), 15, "2 rounds, light (recovery week)."),
  thursdayRun(at(8, THU), 30, "Recovery week: keep it relaxed."),
  easySwim(at(8, FRI), 25),
  saturdayBike(at(8, SAT), 75, "Recovery week."),
  sundayRun(at(8, SUN), 20),
];
