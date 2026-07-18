import { getTemplate } from "@/lib/cv/templates";
import type { ResumeData } from "@/lib/cv/types";

const SAMPLE_DATA: ResumeData = {
  nomeCompleto: "Ana Carolina Souza",
  contato: "São Paulo, SP · ana.souza@email.com · (11) 99999-0000",
  cargoAlvo: "Analista de Marketing Digital",
  resumo:
    "Profissional com 5 anos de experiência em marketing digital, gestão de campanhas e análise de métricas, com foco em crescimento e conversão.",
  experiencias: [
    {
      id: "exp-1",
      empresa: "Agência Alfa",
      cargo: "Analista de Marketing",
      periodo: "2022 — Atual",
      atividades:
        "Gestão de campanhas pagas, aumento de 40% na taxa de conversão e liderança de um time de 3 pessoas.",
    },
    {
      id: "exp-2",
      empresa: "Loja Beta",
      cargo: "Assistente de Marketing",
      periodo: "2020 — 2022",
      atividades: "Produção de conteúdo, e-mail marketing e apoio na gestão de redes sociais.",
    },
  ],
  habilidades: ["Google Ads", "SEO", "Analytics", "CRM"],
  formacao: "Bacharelado em Publicidade e Propaganda — Universidade XYZ (2019)",
};

// Miniatura do template renderizada com dados de exemplo, em escala reduzida.
export function TemplatePreview({ templateId }: { templateId: string }) {
  const template = getTemplate(templateId);
  const TemplateComponent = template.component;

  return (
    <div className="pointer-events-none h-full w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
      <div className="origin-top-left scale-[0.42] sm:scale-[0.48]" style={{ width: "220%" }}>
        <TemplateComponent data={SAMPLE_DATA} />
      </div>
    </div>
  );
}
