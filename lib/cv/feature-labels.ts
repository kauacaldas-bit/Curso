/**
 * Nomes amigáveis das features de IA registradas em ai_usage.
 * Compartilhado entre Server e Client Components (sem dependências server-only).
 */

export const FEATURE_LABELS: Record<string, string> = {
  otimizar_curriculo: "Otimização geral",
  melhorar_experiencia: "Melhoria de experiência",
  adaptar_vaga: "Adaptação à vaga",
  palavras_chave: "Palavras-chave",
  sugestoes: "Sugestões de melhoria",
  ats_score: "ATS Score",
};

export function featureLabel(feature: string): string {
  return FEATURE_LABELS[feature] ?? feature;
}

export interface AiUsageEntry {
  id: string;
  feature: string;
  status: string;
  credits_used: number;
  created_at: string;
}
