import type { ResumeData } from "@/lib/cv/types";

// Template Minimalista: tipografia leve, muito espaço em branco.
export function MinimalistaTemplate({ data }: { data: ResumeData }) {
  return (
    <div className="w-full bg-white p-10 font-sans text-slate-800">
      <h2 className="text-2xl font-light tracking-tight text-slate-900 text-balance">
        {data.nomeCompleto || "Seu Nome Completo"}
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        {[data.cargoAlvo, data.contato || "Brasil · Contato via plataforma"]
          .filter(Boolean)
          .join("  ·  ")}
      </p>

      <div className="mt-8 h-px w-12 bg-slate-900" aria-hidden="true" />

      {data.resumo && (
        <p className="mt-8 max-w-prose text-xs leading-relaxed text-slate-600">{data.resumo}</p>
      )}

      {data.experiencias.length > 0 && (
        <div className="mt-8">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Experiência
          </h3>
          <div className="mt-3 flex flex-col gap-5">
            {data.experiencias.map((exp) => (
              <div key={exp.id}>
                <p className="text-xs font-semibold text-slate-900">
                  {exp.cargo}
                  {exp.empresa ? `, ${exp.empresa}` : ""}
                </p>
                {exp.periodo && <p className="text-[10px] text-slate-400">{exp.periodo}</p>}
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                  {exp.atividades}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.habilidades.length > 0 && (
        <div className="mt-8">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Habilidades
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {data.habilidades.join(", ")}
          </p>
        </div>
      )}

      {data.formacao && (
        <div className="mt-8">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Formação
          </h3>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {data.formacao}
          </p>
        </div>
      )}
    </div>
  );
}
