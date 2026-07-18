"use client";

import { useState } from "react";
import { CheckCircle2, History, RotateCcw } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { featureLabel, type AiUsageEntry } from "@/lib/cv/feature-labels";

function formatDateTime(timestamp: string): string {
  return new Date(timestamp).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryClient({
  history,
  credits,
  isPro,
  userEmail,
}: {
  history: AiUsageEntry[];
  credits: number;
  isPro: boolean;
  userEmail?: string;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
          <div className="mx-auto max-w-4xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Histórico de IA
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
              Todas as análises realizadas com as ferramentas de IA.
            </p>

            <div className="mt-8">
              {history.length === 0 ? (
                <EmptyState
                  icon={History}
                  title="Nenhuma análise ainda"
                  description="Quando você usar as ferramentas de IA no editor, o histórico aparecerá aqui."
                />
              ) : (
                <Card className="overflow-hidden">
                  {/* Desktop: tabela */}
                  <table className="hidden w-full text-left text-sm sm:table">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800 dark:text-slate-500">
                        <th scope="col" className="px-6 py-3.5 font-medium">
                          Análise
                        </th>
                        <th scope="col" className="px-6 py-3.5 font-medium">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3.5 font-medium">
                          Créditos
                        </th>
                        <th scope="col" className="px-6 py-3.5 font-medium">
                          Data
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {history.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                            {featureLabel(entry.feature)}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={entry.status} />
                          </td>
                          <td className="px-6 py-4 tabular-nums text-slate-500 dark:text-slate-400">
                            {entry.credits_used}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                            {formatDateTime(entry.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Mobile: lista */}
                  <ul className="divide-y divide-slate-100 sm:hidden dark:divide-slate-800">
                    {history.map((entry) => (
                      <li key={entry.id} className="flex flex-col gap-2 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-white">
                            {featureLabel(entry.feature)}
                          </span>
                          <StatusBadge status={entry.status} />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
                          <span>{formatDateTime(entry.created_at)}</span>
                          <span className="tabular-nums">
                            {entry.credits_used} crédito{entry.credits_used === 1 ? "" : "s"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "success") {
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Sucesso
      </Badge>
    );
  }

  return (
    <Badge variant="warning" className="gap-1">
      <RotateCcw className="h-3 w-3" aria-hidden="true" />
      Crédito devolvido
    </Badge>
  );
}
