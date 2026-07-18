"use client";

import { useState } from "react";
import { ChevronDown, Gauge, Sparkles, ThumbsUp, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/utils/cn";
import type { ResumeData } from "@/lib/cv/types";

type Categoria = {
  nome: "palavras_chave" | "experiencia" | "formacao" | "clareza_formato";
  score: number;
  comentario: string;
};

type AtsResultado = {
  score: number;
  veredito: string;
  categorias: Categoria[];
  pontosFortes: string[];
  palavrasChaveAusentes: { termo: string; relevancia: "alta" | "media" | "baixa" }[];
  acoes: { acao: string; impacto: "alto" | "medio" | "baixo" }[];
};

const CATEGORIA_LABEL: Record<Categoria["nome"], string> = {
  palavras_chave: "Palavras-chave",
  experiencia: "Experiência",
  formacao: "Formação",
  clareza_formato: "Clareza e formato",
};

const IMPACTO_ORDEM = { alto: 0, medio: 1, baixo: 2 } as const;
const RELEVANCIA_ORDEM = { alta: 0, media: 1, baixa: 2 } as const;

function scoreColorText(score: number) {
  if (score >= 70) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function scoreColorBg(score: number) {
  if (score >= 70) return "bg-emerald-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

export function AtsScorePanel({
  data,
  disabled,
  onCreditsChange,
  onError,
  onSuccess,
}: {
  data: ResumeData;
  disabled: boolean;
  onCreditsChange: (credits: number) => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [descricaoVaga, setDescricaoVaga] = useState("");
  const [isAnalisando, setIsAnalisando] = useState(false);
  const [resultado, setResultado] = useState<AtsResultado | null>(null);

  async function handleCalcular() {
    if (descricaoVaga.trim().length < 50) {
      onError("Cole a descrição completa da vaga (mínimo 50 caracteres).");
      return;
    }

    setIsAnalisando(true);
    try {
      const response = await fetch("/api/ia/ats-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          descricaoVaga,
          cargoAlvo: data.cargoAlvo,
          resumo: data.resumo,
          habilidades: data.habilidades,
          formacao: data.formacao,
          experiencias: data.experiencias.map((e) => ({
            empresa: e.empresa,
            cargo: e.cargo,
            periodo: e.periodo,
            atividades: e.atividades,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erro na resposta do servidor.");
      }

      setResultado(result);
      if (typeof result.creditosRestantes === "number") {
        onCreditsChange(result.creditosRestantes);
      }
      onSuccess("ATS Score calculado.");
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Erro ao calcular o ATS Score. Tente novamente."
      );
    } finally {
      setIsAnalisando(false);
    }
  }

  const acoesOrdenadas = resultado
    ? [...resultado.acoes].sort((a, b) => IMPACTO_ORDEM[a.impacto] - IMPACTO_ORDEM[b.impacto])
    : [];
  const ausentesOrdenadas = resultado
    ? [...resultado.palavrasChaveAusentes].sort(
        (a, b) => RELEVANCIA_ORDEM[a.relevancia] - RELEVANCIA_ORDEM[b.relevancia]
      )
    : [];

  return (
    <section
      aria-label="ATS Score do currículo para uma vaga"
      className="rounded-xl border border-slate-200 dark:border-slate-800"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
      >
        <span className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            ATS Score
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            IA
          </span>
          {resultado && (
            <span className={cn("text-sm font-bold tabular-nums", scoreColorText(resultado.score))}>
              {Math.round(resultado.score)}/100
            </span>
          )}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <Textarea
            label="Descrição da vaga"
            rows={5}
            value={descricaoVaga}
            onChange={(e) => setDescricaoVaga(e.target.value)}
            placeholder="Cole aqui a descrição completa da vaga para calcular seu ATS Score..."
            hint="A IA avalia seu currículo como um sistema de triagem automática. Custa 1 crédito por análise."
          />
          <div className="mt-3">
            <Button
              variant="accent"
              size="sm"
              onClick={handleCalcular}
              isLoading={isAnalisando}
              disabled={disabled}
              className="gap-1.5"
            >
              {!isAnalisando && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              Calcular ATS Score
            </Button>
          </div>

          {resultado && (
            <div className="mt-5 space-y-5">
              {/* Score global */}
              <div className="flex items-center gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div
                  role="meter"
                  aria-valuenow={Math.round(resultado.score)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="ATS Score global"
                  className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(${
                      resultado.score >= 70 ? "#10b981" : resultado.score >= 40 ? "#f59e0b" : "#ef4444"
                    } ${resultado.score * 3.6}deg, rgb(226 232 240 / 0.4) 0deg)`,
                  }}
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-slate-950">
                    <span
                      className={cn(
                        "text-xl font-bold tabular-nums",
                        scoreColorText(resultado.score)
                      )}
                    >
                      {Math.round(resultado.score)}
                    </span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {resultado.veredito}
                </p>
              </div>

              {/* Categorias */}
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Avaliação por categoria
                </p>
                <ul className="mt-2 space-y-3" role="list">
                  {resultado.categorias.map((cat) => (
                    <li key={cat.nome}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {CATEGORIA_LABEL[cat.nome]}
                        </span>
                        <span
                          className={cn(
                            "text-sm font-semibold tabular-nums",
                            scoreColorText(cat.score)
                          )}
                        >
                          {Math.round(cat.score)}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={Math.round(cat.score)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Pontuação de ${CATEGORIA_LABEL[cat.nome]}`}
                        className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                      >
                        <div
                          className={cn("h-full rounded-full transition-all", scoreColorBg(cat.score))}
                          style={{ width: `${cat.score}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-500">
                        {cat.comentario}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pontos fortes */}
              {resultado.pontosFortes.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Pontos fortes
                  </p>
                  <ul className="mt-2 space-y-1.5" role="list">
                    {resultado.pontosFortes.map((ponto) => (
                      <li
                        key={ponto}
                        className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400"
                      >
                        <ThumbsUp
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                        {ponto}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Palavras-chave ausentes */}
              {ausentesOrdenadas.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Palavras-chave ausentes
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
                    {ausentesOrdenadas.map((kw) => (
                      <li
                        key={kw.termo}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
                          kw.relevancia === "alta"
                            ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
                            : kw.relevancia === "media"
                              ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-400"
                              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                        )}
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        {kw.termo}
                        <span className="sr-only">relevância {kw.relevancia}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ações recomendadas */}
              {acoesOrdenadas.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Ações para melhorar seu score
                  </p>
                  <ol className="mt-2 space-y-2" role="list">
                    {acoesOrdenadas.map((item, index) => (
                      <li
                        key={item.acao.slice(0, 40)}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                              item.impacto === "alto"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                : item.impacto === "medio"
                                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                            )}
                          >
                            impacto {item.impacto}
                          </span>
                          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.acao}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
