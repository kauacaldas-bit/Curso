"use client";

import Link from "next/link";
import { ArrowLeft, Check, Download, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

export type SaveStatus = "idle" | "unsaved" | "saving" | "saved";

const STATUS_LABEL: Record<SaveStatus, string> = {
  idle: "",
  unsaved: "Alterações não salvas",
  saving: "Salvando…",
  saved: "Salvo",
};

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "idle") return null;

  return (
    <span
      role="status"
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium",
        status === "saved" && "text-emerald-600 dark:text-emerald-400",
        status === "saving" && "text-slate-500 dark:text-slate-400",
        status === "unsaved" && "text-amber-600 dark:text-amber-400"
      )}
    >
      {status === "saving" && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {status === "saved" && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      {STATUS_LABEL[status]}
    </span>
  );
}

export function EditorToolbar({
  title,
  onTitleChange,
  saveStatus,
  credits,
  onDownload,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  saveStatus: SaveStatus;
  credits: number;
  onDownload: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/dashboard"
          aria-label="Voltar ao painel"
          className="shrink-0 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <label htmlFor="resume-title" className="sr-only">
          Título do currículo
        </label>
        <input
          id="resume-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="min-w-0 truncate rounded-lg bg-transparent px-2 py-1 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-white dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800 sm:text-base"
        />

        <div className="hidden sm:block">
          <SaveIndicator status={saveStatus} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 md:flex">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {credits} créditos
        </div>

        <Button size="sm" onClick={onDownload} className="gap-1.5">
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Baixar PDF</span>
        </Button>
      </div>
    </header>
  );
}
