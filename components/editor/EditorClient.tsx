"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { EditorToolbar, type SaveStatus } from "@/components/editor/EditorToolbar";
import { AdaptarVagaPanel } from "@/components/editor/AdaptarVagaPanel";
import { PalavrasChavePanel } from "@/components/editor/PalavrasChavePanel";
import { SugestoesPanel } from "@/components/editor/SugestoesPanel";
import { AtsScorePanel } from "@/components/editor/AtsScorePanel";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import { updateResume } from "@/lib/cv/actions";
import { getTemplate, TEMPLATES } from "@/lib/cv/templates";
import type { ResumeData, ResumeExperience } from "@/lib/cv/types";

const AUTOSAVE_DELAY_MS = 1200;

export function EditorClient({
  resumeId,
  initialTitle,
  initialTemplateId,
  initialData,
  credits: initialCredits,
  isPro,
}: {
  resumeId: string;
  initialTitle: string;
  initialTemplateId: string;
  initialData: ResumeData;
  credits: number;
  isPro: boolean;
}) {
  const { toast } = useToast();

  const [title, setTitle] = useState(initialTitle);
  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [data, setData] = useState<ResumeData>(initialData);
  const [credits, setCredits] = useState(initialCredits);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [isOtimizando, setIsOtimizando] = useState(false);
  const [melhorandoExpId, setMelhorandoExpId] = useState<string | null>(null);

  // --- Autosave real (debounced) ---------------------------------------
  const isFirstRender = useRef(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(
    async (payload: { title: string; templateId: string; data: ResumeData }) => {
      setSaveStatus("saving");
      const result = await updateResume(resumeId, {
        title: payload.title,
        target_role: payload.data.cargoAlvo || null,
        template_id: payload.templateId,
        data: payload.data,
      });
      if (result.error) {
        setSaveStatus("unsaved");
        toast(result.error, "error");
      } else {
        setSaveStatus("saved");
      }
    },
    [resumeId, toast]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveStatus("unsaved");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void persist({ title, templateId, data });
    }, AUTOSAVE_DELAY_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [title, templateId, data, persist]);

  // Atalho Cmd/Ctrl+S — salva imediatamente.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (saveTimer.current) clearTimeout(saveTimer.current);
        void persist({ title, templateId, data });
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [persist, title, templateId, data]);

  // --- Helpers de edição -------------------------------------------------
  function setField<K extends keyof ResumeData>(field: K, value: ResumeData[K]) {
    setData((prev) => ({ ...prev, [field]: value }));
  }

  function addExperience() {
    const nova: ResumeExperience = {
      id: `exp-${Date.now()}`,
      empresa: "",
      cargo: "",
      periodo: "",
      atividades: "",
    };
    setData((prev) => ({ ...prev, experiencias: [...prev.experiencias, nova] }));
  }

  function updateExperience(id: string, patch: Partial<ResumeExperience>) {
    setData((prev) => ({
      ...prev,
      experiencias: prev.experiencias.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }

  function removeExperience(id: string) {
    setData((prev) => ({
      ...prev,
      experiencias: prev.experiencias.filter((e) => e.id !== id),
    }));
  }

  // --- IA ------------------------------------------------------------------
  async function handleOtimizarComIA() {
    if (!isPro && credits <= 0) {
      toast("Você não tem créditos de IA restantes.", "error");
      return;
    }

    setIsOtimizando(true);
    try {
      const response = await fetch("/api/otimizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cargo: data.cargoAlvo,
          resumoAtual: data.resumo,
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

      setData((prev) => ({
        ...prev,
        resumo: result.resumoOtimizado || prev.resumo,
        experiencias: prev.experiencias.map((exp, i) => ({
          ...exp,
          atividades: result.experienciasOtimizadas?.[i]?.atividades ?? exp.atividades,
        })),
      }));

      if (typeof result.creditosRestantes === "number") {
        setCredits(result.creditosRestantes);
      }
      toast("Currículo otimizado com IA. Confira o resultado no preview.", "success");
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Erro ao chamar a IA. Tente novamente.",
        "error"
      );
    } finally {
      setIsOtimizando(false);
    }
  }

  async function handleMelhorarExperiencia(exp: ResumeExperience) {
    if (!isPro && credits <= 0) {
      toast("Você não tem créditos de IA restantes.", "error");
      return;
    }
    if (exp.atividades.trim().length < 10) {
      toast("Descreva as atividades antes de melhorar com IA.", "error");
      return;
    }

    setMelhorandoExpId(exp.id);
    try {
      const response = await fetch("/api/ia/experiencia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cargoAlvo: data.cargoAlvo,
          empresa: exp.empresa,
          cargo: exp.cargo,
          periodo: exp.periodo,
          atividades: exp.atividades,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erro na resposta do servidor.");
      }

      if (result.atividadesMelhoradas) {
        updateExperience(exp.id, { atividades: result.atividadesMelhoradas });
      }
      if (typeof result.creditosRestantes === "number") {
        setCredits(result.creditosRestantes);
      }
      toast(
        result.justificativa
          ? `Experiência melhorada: ${result.justificativa}`
          : "Experiência melhorada com IA.",
        "success"
      );
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Erro ao chamar a IA. Tente novamente.",
        "error"
      );
    } finally {
      setMelhorandoExpId(null);
    }
  }

  function handleDownload() {
    // Exportação em PDF chega em fase posterior; por ora usa a impressão nativa.
    window.print();
  }

  const template = useMemo(() => getTemplate(templateId), [templateId]);
  const TemplateComponent = template.component;

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
      <div className="print:hidden">
        <EditorToolbar
          title={title}
          onTitleChange={setTitle}
          saveStatus={saveStatus}
          credits={credits}
          onDownload={handleDownload}
        />
      </div>

      <div className="flex flex-1 flex-col md:flex-row">
        {/* ÁREA DE EDIÇÃO */}
        <section
          aria-label="Editor de conteúdo"
          className="w-full overflow-y-auto border-b border-slate-200 p-4 dark:border-slate-800 sm:p-6 md:w-1/2 md:border-b-0 md:border-r lg:p-8 print:hidden"
        >
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
            Conteúdo do currículo
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
            Edite os campos abaixo — o preview ao lado atualiza automaticamente.
          </p>

          {/* Seletor de template */}
          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Modelo do currículo
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  aria-pressed={templateId === t.id}
                  className={
                    templateId === t.id
                      ? "rounded-lg border border-slate-900 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white dark:border-white dark:bg-white dark:text-slate-900"
                      : "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-500"
                  }
                >
                  {t.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 space-y-5">
            <Input
              label="Nome completo"
              value={data.nomeCompleto}
              onChange={(e) => setField("nomeCompleto", e.target.value)}
            />

            <Input
              label="Contato (cidade, e-mail, telefone)"
              value={data.contato}
              onChange={(e) => setField("contato", e.target.value)}
            />

            <Input
              label="Cargo alvo / Objetivo"
              value={data.cargoAlvo}
              onChange={(e) => setField("cargoAlvo", e.target.value)}
            />

            <Textarea
              label="Resumo profissional"
              rows={4}
              value={data.resumo}
              onChange={(e) => setField("resumo", e.target.value)}
              labelAction={
                <Button
                  size="sm"
                  variant="accent"
                  onClick={handleOtimizarComIA}
                  isLoading={isOtimizando}
                  className="gap-1.5"
                >
                  {!isOtimizando && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  Melhorar com IA
                </Button>
              }
              hint={
                isPro
                  ? "Plano Pro: uso de IA sem limite de créditos"
                  : `${credits} crédito${credits === 1 ? "" : "s"} de IA disponíveis`
              }
            />

            {/* Adaptar à vaga (IA) */}
            <AdaptarVagaPanel
              data={data}
              disabled={!isPro && credits <= 0}
              onCreditsChange={setCredits}
              onApplyResumo={(resumo) => setField("resumo", resumo)}
              onError={(message) => toast(message, "error")}
              onSuccess={(message) => toast(message, "success")}
            />

            {/* ATS Score (IA) */}
            <AtsScorePanel
              data={data}
              disabled={!isPro && credits <= 0}
              onCreditsChange={setCredits}
              onError={(message) => toast(message, "error")}
              onSuccess={(message) => toast(message, "success")}
            />

            {/* Palavras-chave (IA) */}
            <PalavrasChavePanel
              data={data}
              disabled={!isPro && credits <= 0}
              onCreditsChange={setCredits}
              onAddHabilidade={(termo) => {
                setData((prev) =>
                  prev.habilidades.some((h) => h.toLowerCase() === termo.toLowerCase())
                    ? prev
                    : { ...prev, habilidades: [...prev.habilidades, termo] }
                );
              }}
              onError={(message) => toast(message, "error")}
              onSuccess={(message) => toast(message, "success")}
            />

            {/* Sugestões de melhoria (IA) */}
            <SugestoesPanel
              data={data}
              disabled={!isPro && credits <= 0}
              onCreditsChange={setCredits}
              onError={(message) => toast(message, "error")}
              onSuccess={(message) => toast(message, "success")}
            />

            {/* Experiências */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Experiências profissionais
                </p>
                <Button size="sm" variant="outline" onClick={addExperience} className="gap-1">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Adicionar
                </Button>
              </div>

              <div className="mt-3 flex flex-col gap-4">
                {data.experiencias.length === 0 && (
                  <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400 dark:border-slate-700">
                    Nenhuma experiência adicionada ainda.
                  </p>
                )}

                {data.experiencias.map((exp, index) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Experiência {index + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        aria-label={`Remover experiência ${index + 1}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        label="Empresa"
                        value={exp.empresa}
                        onChange={(e) => updateExperience(exp.id, { empresa: e.target.value })}
                      />
                      <Input
                        label="Cargo"
                        value={exp.cargo}
                        onChange={(e) => updateExperience(exp.id, { cargo: e.target.value })}
                      />
                    </div>
                    <div className="mt-3">
                      <Input
                        label="Período (ex.: 2022 — Atual)"
                        value={exp.periodo}
                        onChange={(e) => updateExperience(exp.id, { periodo: e.target.value })}
                      />
                    </div>
                    <div className="mt-3">
                      <Textarea
                        label="Atividades e resultados"
                        rows={3}
                        value={exp.atividades}
                        onChange={(e) => updateExperience(exp.id, { atividades: e.target.value })}
                        labelAction={
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMelhorarExperiencia(exp)}
                            isLoading={melhorandoExpId === exp.id}
                            disabled={melhorandoExpId !== null && melhorandoExpId !== exp.id}
                            className="gap-1.5"
                          >
                            {melhorandoExpId !== exp.id && (
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            Melhorar
                          </Button>
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Input
              label="Habilidades (separadas por vírgula)"
              value={data.habilidades.join(", ")}
              onChange={(e) =>
                setField(
                  "habilidades",
                  e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
            />

            <Textarea
              label="Formação"
              rows={3}
              value={data.formacao}
              onChange={(e) => setField("formacao", e.target.value)}
            />
          </div>
        </section>

        {/* PREVIEW */}
        <section
          aria-label="Pré-visualização do currículo"
          className="flex w-full items-start justify-center overflow-y-auto bg-slate-100 p-4 dark:bg-slate-900 sm:p-8 md:w-1/2 print:w-full print:bg-white print:p-0"
        >
          <div className="w-full max-w-[595px] rounded-sm shadow-xl print:max-w-none print:shadow-none">
            <TemplateComponent data={data} />
          </div>
        </section>
      </div>
    </div>
  );
}
