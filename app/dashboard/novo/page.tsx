import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TemplateGallery } from "@/components/dashboard/TemplateGallery";

export const metadata = {
  title: "Escolher modelo | Currículo IA",
};

export default function NovoCurriculoPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar para o dashboard
        </Link>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          Escolha um modelo para começar
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Você pode trocar de modelo a qualquer momento no editor, sem perder o conteúdo.
        </p>

        <div className="mt-8">
          <TemplateGallery />
        </div>
      </div>
    </div>
  );
}
