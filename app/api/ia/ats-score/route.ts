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
  formacao: z.string().max(2000),
  experiencias: z
    .array(
      z.object({
        empresa: z.string().max(200),
        cargo: z.string().max(200),
        periodo: z.string().max(100),
        atividades: z.string().max(2000),
      })
    )
    .max(20),
});

const outputSchema = z.object({
  score: z
    .number()
    .min(0)
    .max(100)
    .describe("Pontuação ATS global do currículo para esta vaga, de 0 a 100"),
  veredito: z
    .string()
    .describe("Resumo objetivo da avaliação em 1 a 2 frases, em português brasileiro"),
  categorias: z
    .array(
      z.object({
        nome: z.enum(["palavras_chave", "experiencia", "formacao", "clareza_formato"])
          .describe("Categoria avaliada"),
        score: z.number().min(0).max(100).describe("Pontuação da categoria, de 0 a 100"),
        comentario: z
          .string()
          .describe("Comentário curto explicando a pontuação desta categoria"),
      })
    )
    .length(4)
    .describe("Avaliação por categoria: exatamente as 4 categorias definidas, uma vez cada"),
  pontosFortes: z
    .array(z.string())
    .max(6)
    .describe("Pontos fortes do currículo em relação a esta vaga"),
  palavrasChaveAusentes: z
    .array(
      z.object({
        termo: z.string().describe("Palavra-chave da vaga ausente no currículo"),
        relevancia: z
          .enum(["alta", "media", "baixa"])
          .describe("Relevância do termo para passar na triagem ATS"),
      })
    )
    .max(12)
    .describe("Palavras-chave importantes da vaga que não aparecem no currículo"),
  acoes: z
    .array(
      z.object({
        acao: z.string().describe("Ação concreta e específica para melhorar a compatibilidade"),
        impacto: z
          .enum(["alto", "medio", "baixo"])
          .describe("Impacto estimado desta ação no score ATS"),
      })
    )
    .min(1)
    .max(8)
    .describe("Ações recomendadas, das mais impactantes às menos impactantes"),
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

    const { descricaoVaga, cargoAlvo, resumo, habilidades, formacao, experiencias } =
      parsed.data;

    const curriculoTexto = [
      `Cargo alvo: ${cargoAlvo || "não informado"}`,
      `Resumo: ${resumo || "não informado"}`,
      `Habilidades: ${habilidades.join(", ") || "não informadas"}`,
      `Formação: ${formacao || "não informada"}`,
      "Experiências:",
      ...(experiencias.length > 0
        ? experiencias.map(
            (e) =>
              `- ${e.cargo || "cargo não informado"} na ${e.empresa || "empresa não informada"} (${e.periodo || "período não informado"}): ${e.atividades || "sem descrição"}`
          )
        : ["- nenhuma experiência cadastrada"]),
    ].join("\n");

    const tamanhoTotal = descricaoVaga.length + curriculoTexto.length;

    if (tamanhoTotal > LIMITE_TOTAL) {
      return NextResponse.json(
        { error: `Conteúdo muito longo (máximo ${LIMITE_TOTAL} caracteres somados).` },
        { status: 400 }
      );
    }

    const prompt = `Você é um sistema ATS (Applicant Tracking System) rigoroso usado por recrutadores no mercado brasileiro. Avalie o currículo abaixo contra a vaga, como um ATS real faria na triagem.

DESCRIÇÃO DA VAGA:
"""
${descricaoVaga}
"""

CURRÍCULO DO CANDIDATO:
"""
${curriculoTexto}
"""

Produza um relatório de avaliação ATS:
1. Score global de 0 a 100, refletindo a chance real de passar na triagem automática desta vaga.
2. Veredito objetivo em 1 a 2 frases.
3. Avalie exatamente estas 4 categorias, cada uma com score 0-100 e comentário curto:
   - palavras_chave: cobertura dos termos e competências exigidos pela vaga;
   - experiencia: aderência da experiência (senioridade, tempo, responsabilidades);
   - formacao: aderência da formação aos requisitos;
   - clareza_formato: clareza, especificidade e mensurabilidade das descrições.
4. Pontos fortes do currículo em relação à vaga (baseados APENAS no que consta no currículo).
5. Palavras-chave importantes da vaga ausentes no currículo, com relevância (alta/media/baixa).
6. Ações concretas para melhorar a compatibilidade, ordenadas por impacto (alto/medio/baixo). Seja específico: diga O QUE alterar e ONDE.

Regras:
- NUNCA invente experiências, habilidades, números ou fatos que não estejam no currículo.
- As ações devem ser realizáveis apenas reescrevendo/reorganizando o que existe ou destacando lacunas que o candidato precisa avaliar.
- Seja consistente: o score global deve refletir as categorias.
- Responda em português brasileiro.`;

    const pipeline = await runAiFeature({
      feature: "ats_score",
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
    console.error("Erro na rota /api/ia/ats-score:", error);
    return NextResponse.json(
      { error: "Erro ao calcular o ATS Score. Tente novamente." },
      { status: 500 }
    );
  }
}
