"use client";

import { useState } from "react";
import { Check, ChevronDown, ClipboardList, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import type { ResumeData } from "@/lib/cv/types";

type Sugestao = {
  campo: "resumo" | "experiencias" | "habilidades" | "formacao" | "cargo_alvo" | "geral";
  problema: string;
  sugestao: string;
  prioridade: "alta" | "media" | "baixa";
};

const CAMPO_LABEL: Record<Sugestao["campo"], string> = {
  resumo: "Resumo",
  experiencias: "Experiências",
  habilidades: "Habilidades",
  formacao: "Formação",
  cargo_alvo: "Cargo alvo",
  geral: "Geral",
};

const PRIORIDADE_ESTILO: Record<Sugestao["prioridade"], string> = {
  alta: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400",
  media:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-400",
  baixa:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
};

const PRIORIDADE_LABEL: Record<Sugestao["prioridade"], string> = {
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
};

export function SugestoesPanel({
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
  const [isGerando, setIsGerando] = useState(false);
  const [sugestoes, setSugestoes] = useState<Sugestao[] | null>(null);
  const [feitas, setFeitas] = useState<Set<number>>(new Set());

  async function handleGerar() {
    setIsGerando(true);
    try {
      const response = await fetch("/api/ia/sugestoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cargoAlvo: data.cargoAlvo,
          nome: data.nomeCompleto,
          resumo: data.resumo,
          habilidades: data.habilidades,
          experiencias: data.experiencias.map((e) => ({
            cargo: e.cargo,
            empresa: e.empresa,
            periodo: e.periodo,
            atividades: e.atividades,
          })),
          formacao: data.formacao,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erro na resposta do servidor.");
      }

      setSugestoes(result.sugestoes ?? []);
      setFeitas(new Set());
      if (typeof result.creditosRestantes === "number") {
        onCreditsChange(result.creditosRestantes);
      }
      onSuccess("Sugestões de melhoria geradas.");
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Erro ao gerar sugestões. Tente novamente."
      );
    } finally {
      setIsGerando(false);
    }
  }

  function toggleFeita(index: number) {
    setFeitas((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  return (
    <section
      aria-label="Sugestões de melhoria do currículo"
      className="rounded-xl border border-slate-200 dark:border-slate-800"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
      >
        <span className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Sugestões de melhoria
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
            A IA revisa o currículo inteiro e aponta problemas com ações concretas, ordenados
            por prioridade. Custa 1 crédito.
          </p>
          <div className="mt-3">
            <Button
              variant="accent"
              size="sm"
              onClick={handleGerar}
              isLoading={isGerando}
              disabled={disabled}
              className="gap-1.5"
            >
              {!isGerando && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              Gerar sugestões
            </Button>
          </div>

          {sugestoes && sugestoes.length > 0 && (
            <ul className="mt-5 space-y-2.5" role="list">
              {sugestoes.map((s, index) => {
                const feita = feitas.has(index);
                return (
                  <li
                    key={`${s.campo}-${index}`}
                    className={cn(
                      "rounded-lg border border-slate-200 p-3 transition-opacity dark:border-slate-800",
                      feita && "opacity-55"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                            PRIORIDADE_ESTILO[s.prioridade]
                          )}
                        >
                          {PRIORIDADE_LABEL[s.prioridade]}
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          {CAMPO_LABEL[s.campo]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFeita(index)}
                        aria-pressed={feita}
                        aria-label={
                          feita
                            ? `Desmarcar sugestão sobre ${CAMPO_LABEL[s.campo]} como concluída`
                            : `Marcar sugestão sobre ${CAMPO_LABEL[s.campo]} como concluída`
                        }
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                          feita
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 text-transparent hover:border-emerald-400 dark:border-slate-700"
                        )}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-sm font-medium text-slate-700 dark:text-slate-300",
                        feita && "line-through"
                      )}
                    >
                      {s.problema}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {s.sugestao}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}

          {sugestoes && sugestoes.length === 0 && (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Nenhuma sugestão encontrada — seu currículo está bem estruturado.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
