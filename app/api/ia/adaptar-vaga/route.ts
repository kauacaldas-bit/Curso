import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_MODEL_ID, runAiFeature } from "@/lib/ai/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_VAGA = 8000;
const LIMITE_TOTAL = 14000;

const requestSchema = z.object({
  descricaoVaga: z
    .string()
    .min(50, "Cole a descrição completa da vaga (mínimo 50 caracteres).")
    .max(LIMITE_VAGA, `Descrição da vaga muito longa (máximo ${LIMITE_VAGA} caracteres).`),
  cargoAlvo: z.string().max(200),
  resumo: z.string().max(3000),
  habilidades: z.array(z.string().max(100)).max(50),
  experiencias: z
    .array(
      z.object({
        id: z.string().max(100),
        empresa: z.string().max(200),
        cargo: z.string().max(200),
        atividades: z.string().max(2000),
      })
    )
    .max(20),
});

const outputSchema = z.object({
  palavrasChaveVaga: z
    .array(
      z.object({
        termo: z.string().describe("Palavra-chave ou competência extraída da vaga"),
        presenteNoCurriculo: z
          .boolean()
          .describe("true se o currículo já menciona este termo ou equivalente direto"),
      })
    )
    .max(15)
    .describe("Palavras-chave mais relevantes da vaga, ordenadas por importância"),
  lacunas: z
    .array(z.string())
    .max(8)
    .describe(
      "Lacunas relevantes do currículo em relação à vaga (requisitos não cobertos ou pouco evidentes)"
    ),
  resumoSugerido: z
    .string()
    .describe(
      "Resumo profissional reescrito e adaptado à vaga, usando apenas fatos presentes no currículo"
    ),
  sugestoesExperiencias: z
    .array(
      z.object({
        experienciaId: z
          .string()
          .describe("id da experiência do currículo à qual a sugestão se refere"),
        sugestao: z
          .string()
          .describe("Sugestão concreta de ajuste na descrição desta experiência para a vaga"),
      })
    )
    .max(10)
    .describe("Sugestões de melhoria por experiência, apenas para experiências existentes"),
  compatibilidade: z
    .number()
    .min(0)
    .max(100)
    .describe("Estimativa de compatibilidade do currículo atual com a vaga, de 0 a 100"),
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

    const { descricaoVaga, cargoAlvo, resumo, habilidades, experiencias } = parsed.data;

    const curriculoTexto = [
      `Cargo alvo: ${cargoAlvo || "não informado"}`,
      `Resumo: ${resumo || "não informado"}`,
      `Habilidades: ${habilidades.join(", ") || "não informadas"}`,
      "Experiências:",
      ...experiencias.map(
        (e) =>
          `- [id: ${e.id}] ${e.cargo || "cargo não informado"} na ${e.empresa || "empresa não informada"}: ${e.atividades || "sem descrição"}`
      ),
    ].join("\n");

    const tamanhoTotal = descricaoVaga.length + curriculoTexto.length;

    if (tamanhoTotal > LIMITE_TOTAL) {
      return NextResponse.json(
        { error: `Conteúdo muito longo (máximo ${LIMITE_TOTAL} caracteres somados).` },
        { status: 400 }
      );
    }

    const prompt = `Você é um especialista em recrutamento e sistemas ATS no mercado brasileiro.

DESCRIÇÃO DA VAGA:
"""
${descricaoVaga}
"""

CURRÍCULO ATUAL DO CANDIDATO:
"""
${curriculoTexto}
"""

Analise a compatibilidade do currículo com a vaga:
1. Extraia as palavras-chave mais importantes da vaga (competências, tecnologias, requisitos) e indique se cada uma já está presente no currículo.
2. Liste as lacunas relevantes: requisitos da vaga não cobertos ou pouco evidentes no currículo.
3. Reescreva o resumo profissional adaptado à vaga — use APENAS fatos que já constam no currículo, NUNCA invente experiências, números ou habilidades.
4. Para cada experiência que puder ser melhor alinhada à vaga, dê uma sugestão concreta usando o id informado entre colchetes.
5. Estime a compatibilidade atual de 0 a 100 (considere requisitos atendidos, palavras-chave presentes e senioridade).

Responda em português brasileiro, com sugestões objetivas e acionáveis.`;

    const pipeline = await runAiFeature({
      feature: "adaptar_vaga",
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
    console.error("Erro na rota /api/ia/adaptar-vaga:", error);
    return NextResponse.json(
      { error: "Erro ao processar a análise da vaga. Tente novamente." },
      { status: 500 }
    );
  }
}
