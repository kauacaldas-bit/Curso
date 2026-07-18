import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_MODEL_ID, runAiFeature } from "@/lib/ai/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_CARACTERES = 4000;

const requestSchema = z.object({
  cargo: z.string(),
  resumoAtual: z.string(),
  experiencias: z.array(
    z.object({
      empresa: z.string().optional().default(""),
      cargo: z.string().optional().default(""),
      periodo: z.string().optional().default(""),
      atividades: z.string(),
    })
  ),
});

const outputSchema = z.object({
  resumoOtimizado: z
    .string()
    .describe("Resumo profissional reescrito, otimizado para ATS"),
  experienciasOtimizadas: z.array(
    z.object({
      empresa: z.string(),
      cargo: z.string(),
      periodo: z.string(),
      atividades: z
        .string()
        .describe(
          "Atividades reescritas com verbos de ação e resultados mensuráveis"
        ),
    })
  ),
  palavrasChave: z
    .array(z.string())
    .describe("Palavras-chave relevantes para o cargo alvo"),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Corpo da requisição inválido. Esperado: cargo, resumoAtual, experiencias.",
        },
        { status: 400 }
      );
    }

    const { cargo, resumoAtual, experiencias } = parsed.data;

    const tamanhoTotal =
      cargo.length +
      resumoAtual.length +
      experiencias.reduce((acc, e) => acc + e.atividades.length, 0);

    if (tamanhoTotal > LIMITE_CARACTERES) {
      return NextResponse.json(
        {
          error: `Conteúdo muito longo (máximo ${LIMITE_CARACTERES} caracteres no total).`,
        },
        { status: 400 }
      );
    }

    const prompt = `Você é um especialista em currículos otimizados para sistemas ATS (Applicant Tracking System) no mercado brasileiro.

Cargo alvo: ${cargo || "não informado"}

Resumo profissional atual:
"${resumoAtual}"

Experiências profissionais atuais:
${experiencias
  .map(
    (e, i) =>
      `${i + 1}. Empresa: ${e.empresa} | Cargo: ${e.cargo} | Período: ${e.periodo}\nAtividades: ${e.atividades}`
  )
  .join("\n\n")}

Reescreva o resumo profissional e as atividades de cada experiência para maximizar a compatibilidade com sistemas ATS:
- Use verbos de ação no passado ou gerúndio.
- Inclua resultados mensuráveis quando possível (sem inventar números).
- Incorpore palavras-chave relevantes para o cargo alvo.
- Mantenha o idioma em português brasileiro.
- Não invente experiências, empresas ou fatos que não constem no texto original.`;

    const pipeline = await runAiFeature({
      feature: "otimizar_curriculo",
      inputChars: tamanhoTotal,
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
    console.error("Erro na rota /api/otimizar:", error);
    return NextResponse.json(
      { error: "Erro ao processar a otimização. Tente novamente." },
      { status: 500 }
    );
  }
}
