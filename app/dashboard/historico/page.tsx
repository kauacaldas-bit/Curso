import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { HistoryClient } from "@/components/dashboard/HistoryClient";
import { getAiUsageHistory } from "@/lib/cv/queries";
import { isProActive } from "@/lib/cv/types";

export const metadata = {
  title: "Histórico de IA | Currículo IA",
};

export default async function HistoricoPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const [{ data: profile }, history] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, ai_credits, pro_access_until")
      .eq("id", user.id)
      .single(),
    getAiUsageHistory(supabase),
  ]);

  return (
    <HistoryClient
      history={history}
      credits={profile?.ai_credits ?? 0}
      isPro={profile ? isProActive(profile) : false}
      userEmail={user.email ?? undefined}
    />
  );
}
