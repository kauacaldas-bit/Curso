import Link from "next/link";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { featureLabel, type ActivityItem, type DashboardStats } from "@/lib/cv/queries";
import { cn } from "@/lib/utils/cn";

function formatRelative(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "agora mesmo";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "ontem";
  if (days < 30) return `há ${days} dias`;
  return new Date(timestamp).toLocaleDateString("pt-BR");
}

export function ActivityPanel({
  activity,
  stats,
}: {
  activity: ActivityItem[];
  stats: DashboardStats;
}) {
  const maxCount = Math.max(1, ...stats.usageByFeature.map((f) => f.count));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Atividades recentes */}
      <Card className="p-6 lg:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Atividades recentes
          </h2>
          <Link
            href="/dashboard/historico"
            className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            Ver histórico completo
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {activity.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-500">
            Nenhuma atividade ainda. Crie um currículo e experimente as ferramentas de IA.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
            {activity.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div
                  className={cn(
                    "shrink-0 rounded-lg p-2",
                    item.kind === "ai"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  )}
                >
                  {item.kind === "ai" ? (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {item.label}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-500">{item.detail}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-400 dark:text-slate-600">
                  {formatRelative(item.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Uso por ferramenta */}
      <Card className="p-6 lg:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Uso por ferramenta</h2>

        {stats.usageByFeature.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-500">
            Você ainda não usou as ferramentas de IA.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-4">
            {stats.usageByFeature.map((item) => (
              <li key={item.feature}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                    {featureLabel(item.feature)}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-slate-400 dark:text-slate-500">
                    {item.count}
                  </span>
                </div>
                <div
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                  role="presentation"
                >
                  <div
                    className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400"
                    style={{ width: `${Math.round((item.count / maxCount) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        {stats.refundedAnalyses > 0 && (
          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Badge variant="warning">{stats.refundedAnalyses} com crédito devolvido</Badge>
          </div>
        )}
      </Card>
    </div>
  );
}
