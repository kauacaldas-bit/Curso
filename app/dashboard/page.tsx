import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ActivityPanel } from "@/components/dashboard/ActivityPanel";
import { getAiUsageStats, getRecentActivity } from "@/lib/cv/queries";
import { isProActive } from "@/lib/cv/types";

export const metadata = {
  title: "Visão geral | Currículo IA",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const [{ data: resumes }, { data: profile }, stats, activity] = await Promise.all([
    supabase
      .from("resumes")
      .select("id, title, target_role, template_id, updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, ai_credits, pro_access_until")
      .eq("id", user.id)
      .single(),
    getAiUsageStats(supabase),
    getRecentActivity(supabase),
  ]);

  const credits = profile?.ai_credits ?? 0;
  const isPro = profile ? isProActive(profile) : false;

  return (
    <DashboardClient
      resumes={(resumes ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        target_role: r.target_role ?? "Sem cargo definido",
        updated_at: new Date(r.updated_at).toLocaleDateString("pt-BR"),
      }))}
      credits={credits}
      isPro={isPro}
      userEmail={user.email ?? undefined}
      overview={
        <div className="flex flex-col gap-6">
          <StatsCards
            totalResumes={resumes?.length ?? 0}
            credits={credits}
            isPro={isPro}
            totalAnalyses={stats.totalAnalyses}
            successfulAnalyses={stats.successfulAnalyses}
          />
          <ActivityPanel activity={activity} stats={stats} />
        </div>
      }
    />
  );
}
