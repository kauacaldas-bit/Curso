import type { ResumeData } from "@/lib/cv/types";

// Template Moderno: sans-serif com faixa lateral de destaque em azul.
export function ModernoTemplate({ data }: { data: ResumeData }) {
  return (
    <div className="flex w-full bg-white font-sans text-slate-800">
      <div className="w-2 shrink-0 bg-blue-700" aria-hidden="true" />
      <div className="flex-1 p-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {data.nomeCompleto || "Seu Nome Completo"}
          </h2>
          {data.cargoAlvo && (
            <p className="text-sm font-semibold text-blue-700">{data.cargoAlvo}</p>
          )}
          <p className="text-xs text-slate-500">
            {data.contato || "Brasil · Contato via plataforma"}
          </p>
        </div>

        {data.resumo && (
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Resumo profissional
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{data.resumo}</p>
          </div>
        )}

        {data.experiencias.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Experiência
            </h3>
            <div className="mt-2 flex flex-col gap-4">
              {data.experiencias.map((exp) => (
                <div key={exp.id} className="border-l-2 border-slate-200 pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{exp.cargo}</p>
                    {exp.periodo && (
                      <p className="text-[10px] font-medium text-slate-400">{exp.periodo}</p>
                    )}
                  </div>
                  {exp.empresa && (
                    <p className="text-[11px] font-medium text-slate-500">{exp.empresa}</p>
                  )}
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {exp.atividades}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.habilidades.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Habilidades
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.habilidades.map((h) => (
                <span
                  key={h}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        )}

        {data.formacao && (
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Formação
            </h3>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">
              {data.formacao}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
