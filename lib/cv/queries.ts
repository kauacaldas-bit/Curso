import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Consultas de leitura do dashboard.
 * Todas usam o client do usuário autenticado (cookies), portanto o RLS
 * garante que apenas os dados do próprio usuário são retornados.
 */

export { featureLabel, FEATURE_LABELS, type AiUsageEntry } from "@/lib/cv/feature-labels";

import { featureLabel } from "@/lib/cv/feature-labels";
import type { AiUsageEntry } from "@/lib/cv/feature-labels";

export interface DashboardStats {
  totalAnalyses: number;
  successfulAnalyses: number;
  refundedAnalyses: number;
  usageByFeature: { feature: string; count: number }[];
}

export async function getAiUsageStats(supabase: SupabaseClient): Promise<DashboardStats> {
  const { data } = await supabase
    .from("ai_usage")
    .select("feature, status")
    .order("created_at", { ascending: false })
    .limit(500);

  const entries = data ?? [];
  const byFeature = new Map<string, number>();
  let successful = 0;
  let refunded = 0;

  for (const entry of entries) {
    byFeature.set(entry.feature, (byFeature.get(entry.feature) ?? 0) + 1);
    if (entry.status === "success") successful += 1;
    else refunded += 1;
  }

  return {
    totalAnalyses: entries.length,
    successfulAnalyses: successful,
    refundedAnalyses: refunded,
    usageByFeature: [...byFeature.entries()]
      .map(([feature, count]) => ({ feature, count }))
      .sort((a, b) => b.count - a.count),
  };
}

export interface ActivityItem {
  id: string;
  kind: "ai" | "resume";
  label: string;
  detail: string;
  status?: string;
  timestamp: string;
}

export async function getRecentActivity(supabase: SupabaseClient): Promise<ActivityItem[]> {
  const [{ data: usage }, { data: resumes }] = await Promise.all([
    supabase
      .from("ai_usage")
      .select("id, feature, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("resumes")
      .select("id, title, updated_at")
      .order("updated_at", { ascending: false })
      .limit(3),
  ]);

  const items: ActivityItem[] = [
    ...(usage ?? []).map((u) => ({
      id: `ai-${u.id}`,
      kind: "ai" as const,
      label: featureLabel(u.feature),
      detail: u.status === "success" ? "Análise concluída" : "Falha — crédito devolvido",
      status: u.status,
      timestamp: u.created_at,
    })),
    ...(resumes ?? []).map((r) => ({
      id: `resume-${r.id}`,
      kind: "resume" as const,
      label: r.title,
      detail: "Currículo atualizado",
      timestamp: r.updated_at,
    })),
  ];

  return items
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);
}

export async function getAiUsageHistory(supabase: SupabaseClient): Promise<AiUsageEntry[]> {
  const { data } = await supabase
    .from("ai_usage")
    .select("id, feature, status, credits_used, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return data ?? [];
}
