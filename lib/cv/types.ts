// Tipos centrais do domínio de currículos.
// Os dados (ResumeData) são totalmente desacoplados do visual (templates).

export interface ResumeExperience {
  id: string;
  empresa: string;
  cargo: string;
  periodo: string;
  atividades: string;
}

export interface ResumeData {
  nomeCompleto: string;
  contato: string;
  cargoAlvo: string;
  resumo: string;
  experiencias: ResumeExperience[];
  habilidades: string[];
  formacao: string;
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  title: string;
  target_role: string | null;
  template_id: string;
  data: Partial<ResumeData>;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  ai_credits: number;
  pro_access_until: string | null;
}

export function isProActive(profile: Pick<Profile, "pro_access_until">): boolean {
  return !!profile.pro_access_until && new Date(profile.pro_access_until) > new Date();
}

export function emptyResumeData(): ResumeData {
  return {
    nomeCompleto: "",
    contato: "",
    cargoAlvo: "",
    resumo: "",
    experiencias: [],
    habilidades: [],
    formacao: "",
  };
}

export function normalizeResumeData(data: Partial<ResumeData> | null | undefined): ResumeData {
  const base = emptyResumeData();
  if (!data) return base;
  return {
    ...base,
    ...data,
    experiencias: Array.isArray(data.experiencias) ? data.experiencias : [],
    habilidades: Array.isArray(data.habilidades) ? data.habilidades : [],
  };
}
