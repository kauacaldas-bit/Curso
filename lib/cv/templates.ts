import type { ComponentType } from "react";
import type { ResumeData } from "@/lib/cv/types";
import { ClassicoTemplate } from "@/components/templates/ClassicoTemplate";
import { ModernoTemplate } from "@/components/templates/ModernoTemplate";
import { MinimalistaTemplate } from "@/components/templates/MinimalistaTemplate";

// Registry de templates: para adicionar um novo modelo, crie o componente em
// components/templates/ e registre-o aqui. Nenhum outro arquivo precisa mudar.

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  component: ComponentType<{ data: ResumeData }>;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: "classico",
    name: "Clássico",
    description: "Serifado e centrado. Ideal para áreas tradicionais e vagas corporativas.",
    component: ClassicoTemplate,
  },
  {
    id: "moderno",
    name: "Moderno",
    description: "Visual limpo com destaque em azul. Ótimo para vendas, tecnologia e marketing.",
    component: ModernoTemplate,
  },
  {
    id: "minimalista",
    name: "Minimalista",
    description: "Tipografia leve e muito espaço em branco. Foco total no conteúdo.",
    component: MinimalistaTemplate,
  },
];

export const DEFAULT_TEMPLATE_ID = "classico";

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
