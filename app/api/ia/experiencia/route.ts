import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_MODEL_ID, runAiFeature } from "@/lib/ai/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_CARACTERES = 3000;

const requestSchema = z.object({
  cargoAlvo: z.string().max(200),
  empresa: z.string().max(200),
  cargo: z.string().max(200),
  periodo: z.string().max(100),
  atividades: z.string().min(10, "Descreva as atividades antes de melhorar com IA."),
});

const outputSchema = z.object({
  atividadesMelhoradas: z
    .string()
    .describe(
      "Descrição de atividades reescrita com verbos de ação, resultados mensuráveis e palavras-chave do cargo alvo"
    ),
  justificativa: z
    .string()
    .describe("Explicação breve (1-2 frases) do que foi melhorado e por quê"),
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

    const { cargoAlvo, empresa, cargo, periodo, atividades } = parsed.data;
    const tamanhoTotal = cargoAlvo.length + atividades.length;

    if (tamanhoTotal > LIMITE_CARACTERES) {
      return NextResponse.json(
        { error: `Conteúdo muito longo (máximo ${LIMITE_CARACTERES} caracteres).` },
        { status: 400 }
      );
    }

    const prompt = `Você é um especialista em currículos otimizados para sistemas ATS no mercado brasileiro.

Cargo alvo do candidato: ${cargoAlvo || "não informado"}

Experiência a melhorar:
- Empresa: ${empresa || "não informada"}
- Cargo: ${cargo || "não informado"}
- Período: ${periodo || "não informado"}
- Atividades atuais: "${atividades}"

Reescreva APENAS a descrição de atividades desta experiência:
- Comece frases com verbos de ação fortes (ex.: liderei, implementei, reduzi, aumentei).
- Destaque resultados e impacto mensurável quando presentes no texto (NUNCA invente números ou fatos).
- Incorpore palavras-chave relevantes para o cargo alvo quando fizer sentido.
- Use frases curtas e objetivas, adequadas a leitura por ATS.
- Mantenha português brasileiro e no máximo 4 frases.`;

    const pipeline = await runAiFeature({
      feature: "melhorar_experiencia",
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
    console.error("Erro na rota /api/ia/experiencia:", error);
    return NextResponse.json(
      { error: "Erro ao processar a melhoria. Tente novamente." },
      { status: 500 }
    );
  }
}
