import { redirect } from "next/navigation";

// Rota legada (?id=...) — o editor agora vive em /dashboard/editar/[id].
export default async function EditarLegacyPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  redirect(id ? `/dashboard/editar/${id}` : "/dashboard");
}
