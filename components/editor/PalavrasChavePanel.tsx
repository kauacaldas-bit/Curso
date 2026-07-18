"use client";

import { useState } from "react";
import { Check, ChevronDown, Plus, Sparkles, Tags, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import type { ResumeData } from "@/lib/cv/types";

type AnalisePalavrasChave = {
  presentes: string[];
  ausentes: { termo: string; motivo: string }[];
  sugeridas: string[];
};

export function PalavrasChavePanel({
  data,
  disabled,
  onCreditsChange,
  onAddHabilidade,
  onError,
  onSuccess,
}: {
  data: ResumeData;
  disabled: boolean;
  onCreditsChange: (credits: number) => void;
  onAddHabilidade: (termo: string) => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [isAnalisando, setIsAnalisando] = useState(false);
  const [analise, setAnalise] = useState<AnalisePalavrasChave | null>(null);

  const habilidadesAtuais = new Set(data.habilidades.map((h) => h.toLowerCase()));

  async function handleAnalisar() {
    if (data.cargoAlvo.trim().length < 3) {
      onError("Defina o cargo alvo do currículo antes de analisar palavras-chave.");
      return;
    }

    setIsAnalisando(true);
    try {
      const response = await fetch("/api/ia/palavras-chave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cargoAlvo: data.cargoAlvo,
          resumo: data.resumo,
          habilidades: data.habilidades,
          experiencias: data.experiencias.map((e) => ({
            cargo: e.cargo,
            empresa: e.empresa,
            atividades: e.atividades,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erro na resposta do servidor.");
      }

      setAnalise(result);
      if (typeof result.creditosRestantes === "number") {
        onCreditsChange(result.creditosRestantes);
      }
      onSuccess("Análise de palavras-chave concluída.");
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Erro ao analisar palavras-chave. Tente novamente."
      );
    } finally {
      setIsAnalisando(false);
    }
  }

  return (
    <section
      aria-label="Análise de palavras-chave"
      className="rounded-xl border border-slate-200 dark:border-slate-800"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
      >
        <span className="flex items-center gap-2">
          <Tags className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Palavras-chave
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            IA
          </span>
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            A IA compara seu currículo com o cargo alvo{" "}
            {data.cargoAlvo ? (
              <span className="font-medium text-slate-700 dark:text-slate-300">
                &ldquo;{data.cargoAlvo}&rdquo;
              </span>
            ) : (
              "(defina o cargo alvo acima)"
            )}{" "}
            e identifica termos que recrutadores e filtros ATS procuram. Custa 1 crédito.
          </p>
          <div className="mt-3">
            <Button
              variant="accent"
              size="sm"
              onClick={handleAnalisar}
              isLoading={isAnalisando}
              disabled={disabled}
              className="gap-1.5"
            >
              {!isAnalisando && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              Analisar palavras-chave
            </Button>
          </div>

          {analise && (
            <div className="mt-5 space-y-5">
              {analise.presentes.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Já presentes no currículo
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
                    {analise.presentes.map((termo) => (
                      <li
                        key={termo}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {termo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analise.ausentes.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Faltando no currículo
                  </p>
                  <ul className="mt-2 space-y-2" role="list">
                    {analise.ausentes.map((item) => (
                      <li
                        key={item.termo}
                        className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-red-700 dark:text-red-400">
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            {item.termo}
                          </span>
                          {!habilidadesAtuais.has(item.termo.toLowerCase()) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                onAddHabilidade(item.termo);
                                onSuccess(`"${item.termo}" adicionada às habilidades.`);
                              }}
                              className="gap-1"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              Adicionar
                            </Button>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                          {item.motivo}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                    Adicione apenas termos que correspondem a habilidades que você realmente
                    possui.
                  </p>
                </div>
              )}

              {analise.sugeridas.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Termos complementares do mercado
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
                    {analise.sugeridas.map((termo) => (
                      <li
                        key={termo}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                      >
                        {termo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
