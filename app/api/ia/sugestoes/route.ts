import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_MODEL_ID, runAiFeature } from "@/lib/ai/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_TOTAL = 12000;

const requestSchema = z.object({
  cargoAlvo: z.string().max(200),
  nome: z.string().max(200),
  resumo: z.string().max(3000),
  habilidades: z.array(z.string().max(100)).max(50),
  experiencias: z
    .array(
      z.object({
        cargo: z.string().max(200),
        empresa: z.string().max(200),
        periodo: z.string().max(100),
        atividades: z.string().max(2000),
      })
    )
    .max(20),
  formacao: z.string().max(2000),
});

const CAMPOS_VALIDOS = [
  "resumo",
  "experiencias",
  "habilidades",
  "formacao",
  "cargo_alvo",
  "geral",
] as const;

const outputSchema = z.object({
  sugestoes: z
    .array(
      z.object({
        campo: z
          .enum(CAMPOS_VALIDOS)
          .describe("Seção do currículo à qual a sugestão se refere"),
        problema: z
          .string()
          .describe("Problema identificado nesta seção, em uma frase objetiva"),
        sugestao: z
          .string()
          .describe("Ação concreta e específica que o candidato deve tomar para resolver"),
        prioridade: z
          .enum(["alta", "media", "baixa"])
          .describe("alta = impacta diretamente a chance de entrevista; baixa = refinamento"),
      })
    )
    .min(1)
    .max(10)
    .describe("Sugestões de melhoria ordenadas da mais importante para a menos importante"),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(json);

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Corpo da requisição inválido." },
        { status: 400 }
      );
    }

    const { cargoAlvo, nome, resumo, habilidades, experiencias, formacao } = parsed.data;

    const curriculoTexto = [
      `Nome: ${nome || "não informado"}`,
      `Cargo alvo: ${cargoAlvo || "não informado"}`,
      `Resumo: ${resumo || "não informado"}`,
      `Habilidades: ${habilidades.join(", ") || "não informadas"}`,
      "Experiências:",
      ...(experiencias.length > 0
        ? experiencias.map(
            (e) =>
              `- ${e.cargo || "cargo não informado"} na ${e.empresa || "empresa não informada"} (${e.periodo || "período não informado"}): ${e.atividades || "sem descrição"}`
          )
        : ["- nenhuma experiência cadastrada"]),
      `Formação: ${formacao || "não informada"}`,
    ].join("\n");

    if (curriculoTexto.length > LIMITE_TOTAL) {
      return NextResponse.json(
        { error: `Conteúdo muito longo (máximo ${LIMITE_TOTAL} caracteres somados).` },
        { status: 400 }
      );
    }

    const prompt = `Você é um revisor sênior de currículos, especialista em recrutamento e sistemas ATS no mercado brasileiro.

CURRÍCULO DO CANDIDATO:
"""
${curriculoTexto}
"""

Faça uma revisão crítica e gere sugestões de melhoria acionáveis:
- Para cada sugestão, identifique: a seção afetada (resumo, experiencias, habilidades, formacao, cargo_alvo ou geral), o problema em uma frase, a ação concreta a tomar e a prioridade.
- Prioridade alta = impacta diretamente a chance de passar em triagem/conseguir entrevista (ex.: resumo vago, experiências sem resultados quantificados, seções vazias).
- Prioridade média = melhora relevante mas não bloqueante.
- Prioridade baixa = refinamento de estilo.
- Seja específico: aponte O QUE mudar e COMO. Evite conselhos genéricos como "melhore seu resumo".
- NUNCA sugira inventar experiências, números ou habilidades que o candidato não afirmou ter.
- Ordene da mais importante para a menos importante.
- Responda em português brasileiro.`;

    const pipeline = await runAiFeature({
      feature: "sugestoes",
      inputChars: curriculoTexto.length,
      generate: async () => {
        const { output } = await generateText({
          model: AI_MODEL_ID,
          output: Output.object({ schema: outputSchema }),
          prompt,
        });
        return output;
      },
    });

    if (!pipeline.ok) {
      return pipeline.response;
    }

    return NextResponse.json({
      ...pipeline.result,
      creditosRestantes: pipeline.creditosRestantes,
    });
  } catch (error) {
    console.error("Erro na rota /api/ia/sugestoes:", error);
    return NextResponse.json(
      { error: "Erro ao gerar sugestões. Tente novamente." },
      { status: 500 }
    );
  }
}
