import type { ResumeData } from "@/lib/cv/types";

// Template Clássico: serifado, centrado, ideal para áreas tradicionais.
export function ClassicoTemplate({ data }: { data: ResumeData }) {
  return (
    <div className="w-full bg-white p-8 font-serif text-slate-800">
      <div className="border-b-2 border-slate-800 pb-4 text-center">
        <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-900 text-balance">
          {data.nomeCompleto || "Seu Nome Completo"}
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          {data.contato || "Brasil · Contato via plataforma"}
        </p>
      </div>

      {data.cargoAlvo && (
        <div className="mt-6">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-wider text-slate-900">
            Objetivo profissional
          </h3>
          <p className="mt-2 font-sans text-sm font-semibold italic text-slate-700">
            {data.cargoAlvo}
          </p>
        </div>
      )}

      {data.resumo && (
        <div className="mt-6">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-wider text-slate-900">
            Resumo qualificativo
          </h3>
          <p className="mt-2 text-justify font-sans text-xs leading-relaxed text-slate-600">
            {data.resumo}
          </p>
        </div>
      )}

      {data.experiencias.length > 0 && (
        <div className="mt-6">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-wider text-slate-900">
            Experiência profissional
          </h3>
          <div className="mt-2 flex flex-col gap-3">
            {data.experiencias.map((exp) => (
              <div key={exp.id}>
                <p className="font-sans text-xs font-bold text-slate-800">
                  {exp.cargo}
                  {exp.empresa ? ` — ${exp.empresa}` : ""}
                </p>
                {exp.periodo && (
                  <p className="font-sans text-[10px] uppercase tracking-wide text-slate-500">
                    {exp.periodo}
                  </p>
                )}
                <p className="mt-1 whitespace-pre-line text-justify font-sans text-xs leading-relaxed text-slate-600">
                  {exp.atividades}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.habilidades.length > 0 && (
        <div className="mt-6">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-wider text-slate-900">
            Habilidades
          </h3>
          <p className="mt-2 font-sans text-xs leading-relaxed text-slate-600">
            {data.habilidades.join(" · ")}
          </p>
        </div>
      )}

      {data.formacao && (
        <div className="mt-6">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-wider text-slate-900">
            Formação
          </h3>
          <p className="mt-2 whitespace-pre-line font-sans text-xs leading-relaxed text-slate-600">
            {data.formacao}
          </p>
        </div>
      )}

      <div className="mt-12 border-t border-slate-100 pt-6 text-center font-sans text-[10px] text-slate-400">
        Currículo formatado eletronicamente para máxima compatibilidade com sistemas ATS corporativos.
      </div>
    </div>
  );
}
