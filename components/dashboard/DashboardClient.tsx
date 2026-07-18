"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { FilePlus2, Plus } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ResumeCard, type ResumeCardData } from "@/components/dashboard/ResumeCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { buttonVariants } from "@/components/ui/button-variants";
import { useToast } from "@/components/ui/toast";
import { deleteResume } from "@/lib/cv/actions";

export function DashboardClient({
  resumes,
  credits,
  isPro,
  userEmail,
  overview,
}: {
  resumes: ResumeCardData[];
  credits: number;
  isPro: boolean;
  userEmail?: string;
  overview?: React.ReactNode;
}) {
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function confirmDelete() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    startDelete(async () => {
      const result = await deleteResume(id);
      if (result.error) {
        toast(result.error, "error");
      } else {
        toast("Currículo excluído.", "info");
      }
      setPendingDeleteId(null);
    });
  }

  const resumeBeingDeleted = resumes.find((r) => r.id === pendingDeleteId);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <DashboardSidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-h-screen flex-1 flex-col">
        <DashboardHeader
          credits={credits}
          isPro={isPro}
          userEmail={userEmail}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {overview && (
              <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Visão geral
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
                  Acompanhe seus currículos e o uso das ferramentas de IA.
                </p>
                <div className="mt-6">{overview}</div>
              </div>
            )}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Meus currículos
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
                  {`${resumes.length} currículo${resumes.length === 1 ? "" : "s"} criado${resumes.length === 1 ? "" : "s"}`}
                </p>
              </div>

              <Link href="/dashboard/novo" className={buttonVariants({ className: "gap-1.5" })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Criar novo currículo
              </Link>
            </div>

            <div className="mt-8">
              {resumes.length === 0 ? (
                <EmptyState
                  icon={FilePlus2}
                  title="Nenhum currículo por aqui"
                  description="Comece criando um currículo otimizado com IA agora mesmo."
                  action={
                    <Link href="/dashboard/novo" className={buttonVariants({ className: "gap-1.5" })}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Criar meu primeiro currículo
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {resumes.map((resume) => (
                    <ResumeCard
                      key={resume.id}
                      resume={resume}
                      onDelete={(id) => setPendingDeleteId(id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Modal
        open={!!pendingDeleteId}
        onClose={() => setPendingDeleteId(null)}
        title="Excluir currículo?"
        description={
          resumeBeingDeleted
            ? `"${resumeBeingDeleted.title}" será excluído permanentemente. Essa ação não pode ser desfeita.`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDeleteId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete} isLoading={isDeleting}>
              Excluir
            </Button>
          </>
        }
      />
    </div>
  );
}
