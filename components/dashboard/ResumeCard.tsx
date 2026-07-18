import Link from "next/link";
import { FileText, Pencil, Target, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

export interface ResumeCardData {
  id: string;
  title: string;
  target_role: string;
  updated_at: string;
}

export function ResumeCard({
  resume,
  onDelete,
}: {
  resume: ResumeCardData;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="flex flex-col justify-between p-6 transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between">
          <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="text-xs text-slate-400 dark:text-slate-600">
            Atualizado em {resume.updated_at}
          </span>
        </div>
        <h3 className="mt-4 truncate text-lg font-semibold text-slate-900 dark:text-white">
          {resume.title}
        </h3>
        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded border border-slate-100 bg-slate-50 px-2 py-0.5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />
          {resume.target_role}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Link
          href={`/dashboard/editar/${resume.id}`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Editar
        </Link>
        <button
          type="button"
          onClick={() => onDelete(resume.id)}
          aria-label={`Excluir ${resume.title}`}
          className="rounded-lg border border-slate-200 p-2 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-slate-700 dark:hover:border-red-900 dark:hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
