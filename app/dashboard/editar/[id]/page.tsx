import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EditorClient } from "@/components/editor/EditorClient";
import { isProActive, normalizeResumeData } from "@/lib/cv/types";

export const metadata = {
  title: "Editor de currículo | Currículo IA",
};

export default async function EditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const [{ data: resume }, { data: profile }] = await Promise.all([
    supabase
      .from("resumes")
      .select("id, title, target_role, template_id, data, updated_at")
      .eq("id", id)
      .single(),
    supabase
      .from("profiles")
      .select("id, full_name, ai_credits, pro_access_until")
      .eq("id", user.id)
      .single(),
  ]);

  if (!resume) notFound();

  return (
    <EditorClient
      resumeId={resume.id}
      initialTitle={resume.title}
      initialTemplateId={resume.template_id}
      initialData={normalizeResumeData(resume.data)}
      credits={profile?.ai_credits ?? 0}
      isPro={profile ? isProActive(profile) : false}
    />
  );
}
