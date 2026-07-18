import "server-only";

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const AI_MODEL_ID = "google/gemini-3.5-flash";

// Rate limiting por usuário: máximo de chamadas por janela deslizante.
// Vale para todos, inclusive Pro — créditos limitam o total, isto limita a frequência.
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;

type PipelineSuccess<T> = {
  ok: true;
  result: T;
  creditosRestantes: number;
};

type PipelineFailure = {
  ok: false;
  response: NextResponse;
};

/**
 * Pipeline compartilhado de features de IA:
 * autenticação → rate limit → débito atômico de crédito → execução →
 * auditoria em ai_usage → reembolso automático em falha.
 *
 * O handler `generate` recebe o id do usuário e deve retornar o resultado
 * estruturado da IA. Qualquer exceção nele dispara reembolso + registro de erro.
 */
export async function runAiFeature<T>(options: {
  feature: string;
  inputChars: number;
  generate: (userId: string) => Promise<T>;
}): Promise<PipelineSuccess<T> | PipelineFailure> {
  const { feature, inputChars, generate } = options;

  // 1. Autenticação obrigatória — nenhuma feature de IA fica aberta ao público.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Você precisa estar logado para usar a IA." },
        { status: 401 }
      ),
    };
  }

  // 2. Rate limiting por usuário (janela deslizante, contado em ai_usage).
  const admin = createAdminClient();
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
  const { count: recentCalls, error: rateError } = await admin
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", windowStart);

  if (rateError) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Não foi possível verificar o limite de uso. Tente novamente." },
        { status: 500 }
      ),
    };
  }

  if ((recentCalls ?? 0) >= RATE_LIMIT_MAX) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Muitas solicitações em pouco tempo. Aguarde um minuto e tente novamente." },
        { status: 429, headers: { "Retry-After": "60" } }
      ),
    };
  }

  // 3. Débito atômico de crédito (server-side, não burlável).
  const { data: creditRows, error: creditError } = await supabase.rpc("consume_ai_credit");
  const credit = Array.isArray(creditRows) ? creditRows[0] : creditRows;

  if (creditError || !credit) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Não foi possível verificar seus créditos. Tente novamente." },
        { status: 500 }
      ),
    };
  }

  if (!credit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Você não tem créditos de IA restantes. Faça upgrade para o plano Pro." },
        { status: 402 }
      ),
    };
  }

  // 4. Execução isolada: falha após o débito → reembolso via service_role.
  try {
    const result = await generate(user.id);

    // Auditoria de consumo (escrita permitida apenas ao service_role).
    await admin.from("ai_usage").insert({
      user_id: user.id,
      feature,
      model: AI_MODEL_ID,
      status: "success",
      credits_used: 1,
      input_chars: inputChars,
    });

    return { ok: true, result, creditosRestantes: credit.remaining };
  } catch (aiError) {
    console.error(`Falha na IA (${feature}) após débito, reembolsando:`, aiError);
    try {
      await admin.rpc("refund_ai_credit", { target_user_id: user.id });
    } catch (refundError) {
      console.error("Falha ao reembolsar crédito:", refundError);
    }

    // Registra a falha para auditoria e para o rate limiting contar tentativas falhas.
    await admin
      .from("ai_usage")
      .insert({
        user_id: user.id,
        feature,
        model: AI_MODEL_ID,
        status: "error",
        credits_used: 0,
        input_chars: inputChars,
      })
      .then(undefined, () => {});

    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "O serviço de IA está indisponível no momento. Seu crédito foi devolvido — tente novamente em instantes.",
        },
        { status: 502 }
      ),
    };
  }
}
