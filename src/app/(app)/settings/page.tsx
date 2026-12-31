import type { Metadata } from "next";
import { isOwnerEmail, requireAthlete } from "@/lib/data/auth";
import { getPrimaryGoalEvent, hasSeed } from "@/lib/data/queries";
import { OWNER_SEED_KEY } from "@/lib/training/seed-data";
import { BASE_PLAN_SEED_KEY } from "@/lib/training/base-plan";
import { COUCH_PLAN_SEED_KEY } from "@/lib/training/couch-plan";
import { SettingsForms } from "@/components/settings/settings-forms";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, profile, email } = await requireAthlete();
  const owner = isOwnerEmail(email);
  const [event, seeded, couchPlan, basePlan] = await Promise.all([
    getPrimaryGoalEvent(supabase),
    owner ? hasSeed(supabase, OWNER_SEED_KEY) : Promise.resolve(false),
    owner ? hasSeed(supabase, COUCH_PLAN_SEED_KEY) : Promise.resolve(false),
    owner ? hasSeed(supabase, BASE_PLAN_SEED_KEY) : Promise.resolve(false),
  ]);
  const starterPlan = !owner ? "hidden" : !seeded ? "available" : !couchPlan ? "couch-plan" : !basePlan ? "base-plan" : "applied";
  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" />
      <SettingsForms profile={profile} event={event} email={email} starterPlan={starterPlan} />
    </>
  );
}
