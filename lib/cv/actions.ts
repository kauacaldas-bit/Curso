"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_TEMPLATE_ID, TEMPLATES } from "@/lib/cv/templates";
import { firstZodError, resumePatchSchema } from "@/lib/cv/validation";
import type { ResumeData } from "@/lib/cv/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  return { supabase, user };
}

export async function createResume(templateId: string) {
  const { supabase, user } = await requireUser();

  const validTemplate = TEMPLATES.some((t) => t.id === templateId)
    ? templateId
    : DEFAULT_TEMPLATE_ID;

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: "Currículo sem título",
      template_id: validTemplate,
      data: {},
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("Não foi possível criar o currículo. Tente novamente.");
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard/editar/${data.id}`);
}

export async function updateResume(
  id: string,
  patch: {
    title?: string;
    target_role?: string | null;
    template_id?: string;
    data?: Partial<ResumeData>;
  }
) {
  const { supabase, user } = await requireUser();

  // Validação server-side: tamanhos máximos por campo e formato do patch.
  const parsed = resumePatchSchema.safeParse(patch);
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  if (Object.keys(parsed.data).length === 0) {
    return { error: "Nenhuma alteração para salvar." };
  }

  if (parsed.data.template_id && !TEMPLATES.some((t) => t.id === parsed.data.template_id)) {
    return { error: "Template inválido." };
  }

  const { error } = await supabase
    .from("resumes")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível salvar. Tente novamente." };
  }

  return { error: null };
}

export async function deleteResume(id: string) {
  const { supabase, user } = await requireUser();

  const { error } = await supabase.from("resumes").delete().eq("id", id).eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível excluir o currículo." };
  }

  revalidatePath("/dashboard");
  return { error: null };
}
