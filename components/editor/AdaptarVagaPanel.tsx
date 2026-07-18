"use client";

import { useState } from "react";
import { Briefcase, Check, ChevronDown, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/utils/cn";
import type { ResumeData } from "@/lib/cv/types";

export type AnaliseVaga = {
  palavrasChaveVaga: { termo: string; presenteNoCurriculo: boolean }[];
  lacunas: string[];
  resumoSugerido: string;
  sugestoesExperiencias: { experienciaId: string; sugestao: string }[];
  compatibilidade: number;
};

export function AdaptarVagaPanel({
  data,
  disabled,
  onCreditsChange,
  onApplyResumo,
  onError,
  onSuccess,
}: {
  data: ResumeData;
  disabled: boolean;
  onCreditsChange: (credits: number) => void;
  onApplyResumo: (resumo: string) => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [descricaoVaga, setDescricaoVaga] = useState("");
  const [isAnalisando, setIsAnalisando] = useState(false);
  const [analise, setAnalise] = useState<AnaliseVaga | null>(null);
  const [resumoAplicado, setResumoAplicado] = useState(false);

  async function handleAnalisar() {
    if (descricaoVaga.trim().length < 50) {
      onError("Cole a descrição completa da vaga (mínimo 50 caracteres).");
      return;
    }

    setIsAnalisando(true);
    setResumoAplicado(false);
    try {
      const response = await fetch("/api/ia/adaptar-vaga", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          descricaoVaga,
          cargoAlvo: data.cargoAlvo,
          resumo: data.resumo,
          habilidades: data.habilidades,
          experiencias: data.experiencias.map((e) => ({
            id: e.id,
            empresa: e.empresa,
            cargo: e.cargo,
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
      onSuccess("Análise da vaga concluída.");
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Erro ao analisar a vaga. Tente novamente."
      );
    } finally {
      setIsAnalisando(false);
    }
  }

  function experienciaLabel(id: string) {
    const index = data.experiencias.findIndex((e) => e.id === id);
    if (index === -1) return null;
    const exp = data.experiencias[index];
    const nome = [exp.cargo, exp.empresa].filter(Boolean).join(" — ");
    return nome || `Experiência ${index + 1}`;
  }

  const compatibilidadeCor =
    analise == null
      ? ""
      : analise.compatibilidade >= 70
        ? "text-emerald-600 dark:text-emerald-400"
        : analise.compatibilidade >= 40
          ? "text-amber-600 dark:text-amber-400"
          : "text-red-600 dark:text-red-400";

  return (
    <section
      aria-label="Adaptar currículo a uma vaga"
      className="rounded-xl border border-slate-200 dark:border-slate-800"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
      >
        <span className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Adaptar à vaga
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            IA
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform",
            open && "rotate-180"
          )}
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
            placeholder="Cole aqui a descrição completa da vaga (requisitos, responsabilidades, tecnologias)..."
            hint="A IA compara seu currículo com a vaga e sugere ajustes. Custa 1 crédito por análise."
          />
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
              Analisar compatibilidade
            </Button>
          </div>

          {analise && (
            <div className="mt-5 space-y-5">
              {/* Compatibilidade */}
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Compatibilidade com a vaga
                  </p>
                  <p className={cn("text-2xl font-bold tabular-nums", compatibilidadeCor)}>
                    {analise.compatibilidade}%
                  </p>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={analise.compatibilidade}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Compatibilidade com a vaga"
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      analise.compatibilidade >= 70
                        ? "bg-emerald-500"
                        : analise.compatibilidade >= 40
                          ? "bg-amber-500"
                          : "bg-red-500"
                    )}
                    style={{ width: `${analise.compatibilidade}%` }}
                  />
                </div>
              </div>

              {/* Palavras-chave */}
              {analise.palavrasChaveVaga.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Palavras-chave da vaga
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
                    {analise.palavrasChaveVaga.map((kw) => (
                      <li
                        key={kw.termo}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
                          kw.presenteNoCurriculo
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                            : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
                        )}
                      >
                        {kw.presenteNoCurriculo ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <X className="h-3 w-3" aria-hidden="true" />
                        )}
                        {kw.termo}
                        <span className="sr-only">
                          {kw.presenteNoCurriculo
                            ? "presente no currículo"
                            : "faltando no currículo"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Lacunas */}
              {analise.lacunas.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Lacunas identificadas
                  </p>
                  <ul className="mt-2 space-y-1.5" role="list">
                    {analise.lacunas.map((lacuna) => (
                      <li
                        key={lacuna}
                        className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400"
                      >
                        <X
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500"
                          aria-hidden="true"
                        />
                        {lacuna}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Resumo sugerido */}
              {analise.resumoSugerido && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Resumo adaptado à vaga
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {analise.resumoSugerido}
                  </p>
                  <div className="mt-2.5">
                    <Button
                      size="sm"
                      variant={resumoAplicado ? "outline" : "accent"}
                      disabled={resumoAplicado}
                      onClick={() => {
                        onApplyResumo(analise.resumoSugerido);
                        setResumoAplicado(true);
                        onSuccess("Resumo adaptado aplicado ao currículo.");
                      }}
                      className="gap-1.5"
                    >
                      {resumoAplicado ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Aplicado
                        </>
                      ) : (
                        "Aplicar ao currículo"
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* Sugestões por experiência */}
              {analise.sugestoesExperiencias.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Sugestões por experiência
                  </p>
                  <ul className="mt-2 space-y-2.5" role="list">
                    {analise.sugestoesExperiencias.map((s) => {
                      const label = experienciaLabel(s.experienciaId);
                      if (!label) return null;
                      return (
                        <li
                          key={`${s.experienciaId}-${s.sugestao.slice(0, 24)}`}
                          className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                        >
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {label}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {s.sugestao}
                          </p>
                        </li>
                      );
                    })}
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
