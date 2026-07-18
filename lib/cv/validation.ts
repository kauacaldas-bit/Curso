import { z } from "zod";

// Limites de tamanho por campo — protegem contra payloads abusivos no JSONB.
export const LIMITS = {
  title: 120,
  targetRole: 120,
  nomeCompleto: 120,
  contato: 300,
  cargoAlvo: 120,
  resumo: 2000,
  empresa: 120,
  cargoExp: 120,
  periodo: 60,
  atividades: 2000,
  habilidade: 60,
  formacao: 1000,
  maxExperiencias: 20,
  maxHabilidades: 40,
} as const;

const experienceSchema = z.object({
  id: z.string().max(64),
  empresa: z.string().max(LIMITS.empresa, `Empresa: máximo ${LIMITS.empresa} caracteres.`),
  cargo: z.string().max(LIMITS.cargoExp, `Cargo: máximo ${LIMITS.cargoExp} caracteres.`),
  periodo: z.string().max(LIMITS.periodo, `Período: máximo ${LIMITS.periodo} caracteres.`),
  atividades: z
    .string()
    .max(LIMITS.atividades, `Atividades: máximo ${LIMITS.atividades} caracteres.`),
});

export const resumeDataSchema = z
  .object({
    nomeCompleto: z
      .string()
      .max(LIMITS.nomeCompleto, `Nome: máximo ${LIMITS.nomeCompleto} caracteres.`),
    contato: z.string().max(LIMITS.contato, `Contato: máximo ${LIMITS.contato} caracteres.`),
    cargoAlvo: z.string().max(LIMITS.cargoAlvo, `Cargo alvo: máximo ${LIMITS.cargoAlvo} caracteres.`),
    resumo: z.string().max(LIMITS.resumo, `Resumo: máximo ${LIMITS.resumo} caracteres.`),
    experiencias: z
      .array(experienceSchema)
      .max(LIMITS.maxExperiencias, `Máximo de ${LIMITS.maxExperiencias} experiências.`),
    habilidades: z
      .array(z.string().max(LIMITS.habilidade, `Habilidade: máximo ${LIMITS.habilidade} caracteres.`))
      .max(LIMITS.maxHabilidades, `Máximo de ${LIMITS.maxHabilidades} habilidades.`),
    formacao: z.string().max(LIMITS.formacao, `Formação: máximo ${LIMITS.formacao} caracteres.`),
  })
  .partial()
  .strict();

export const resumePatchSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "O título não pode ficar vazio.")
      .max(LIMITS.title, `Título: máximo ${LIMITS.title} caracteres.`),
    target_role: z
      .string()
      .max(LIMITS.targetRole, `Cargo alvo: máximo ${LIMITS.targetRole} caracteres.`)
      .nullable(),
    template_id: z.string().max(64),
    data: resumeDataSchema,
  })
  .partial()
  .strict();

export type ResumePatch = z.infer<typeof resumePatchSchema>;

/** Retorna a primeira mensagem de erro legível de um resultado Zod. */
export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos.";
}
