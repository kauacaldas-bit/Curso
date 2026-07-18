import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_MODEL_ID, runAiFeature } from "@/lib/ai/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_TOTAL = 12000;

const requestSchema = z.object({
  cargoAlvo: z
    .string()
    .min(3, "Defina o cargo alvo do currículo antes de analisar palavras-chave.")
    .max(200),
  resumo: z.string().max(3000),
  habilidades: z.array(z.string().max(100)).max(50),
  experiencias: z
    .array(
      z.object({
        cargo: z.string().max(200),
        empresa: z.string().max(200),
        atividades: z.string().max(2000),
      })
    )
    .max(20),
});

const outputSchema = z.object({
  presentes: z
    .array(z.string())
    .max(20)
    .describe("Palavras-chave relevantes para o cargo alvo que JÁ estão no currículo"),
  ausentes: z
    .array(
      z.object({
        termo: z.string().describe("Palavra-chave relevante que falta no currículo"),
        motivo: z
          .string()
          .describe("Por que este termo é importante para o cargo alvo, em uma frase"),
      })
    )
    .max(12)
    .describe("Palavras-chave importantes para o cargo alvo ausentes do currículo"),
  sugeridas: z
    .array(z.string())
    .max(10)
    .describe(
      "Termos complementares do mercado brasileiro que fortaleceriam o currículo para este cargo"
    ),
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

    const { cargoAlvo, resumo, habilidades, experiencias } = parsed.data;

    const curriculoTexto = [
      `Cargo alvo: ${cargoAlvo}`,
      `Resumo: ${resumo || "não informado"}`,
      `Habilidades: ${habilidades.join(", ") || "não informadas"}`,
      "Experiências:",
      ...experiencias.map(
        (e) =>
          `- ${e.cargo || "cargo não informado"} na ${e.empresa || "empresa não informada"}: ${e.atividades || "sem descrição"}`
      ),
    ].join("\n");

    if (curriculoTexto.length > LIMITE_TOTAL) {
      return NextResponse.json(
        { error: `Conteúdo muito longo (máximo ${LIMITE_TOTAL} caracteres somados).` },
        { status: 400 }
      );
    }

    const prompt = `Você é um especialista em recrutamento, sistemas ATS e mercado de trabalho brasileiro.

CURRÍCULO DO CANDIDATO:
"""
${curriculoTexto}
"""

Analise as palavras-chave do currículo em relação ao cargo alvo "${cargoAlvo}":
1. Liste as palavras-chave relevantes para este cargo que JÁ aparecem no currículo (termos exatos ou equivalentes diretos).
2. Liste as palavras-chave importantes para este cargo que estão AUSENTES, explicando em uma frase por que cada uma importa (recrutadores e filtros ATS buscam por elas).
3. Sugira termos complementares usados no mercado brasileiro que fortaleceriam o currículo para este cargo.

Regras:
- Considere APENAS o que está escrito no currículo — não presuma habilidades não mencionadas.
- Não repita termos entre as três listas.
- Responda em português brasileiro.`;

    const pipeline = await runAiFeature({
      feature: "palavras_chave",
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
    console.error("Erro na rota /api/ia/palavras-chave:", error);
    return NextResponse.json(
      { error: "Erro ao analisar palavras-chave. Tente novamente." },
      { status: 500 }
    );
  }
}
