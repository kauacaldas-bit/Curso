import type { LucideIcon } from "lucide-react";
import { FileText, Sparkles, TrendingUp, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

interface Stat {
  label: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  iconClass: string;
}

export function StatsCards({
  totalResumes,
  credits,
  isPro,
  totalAnalyses,
  successfulAnalyses,
}: {
  totalResumes: number;
  credits: number;
  isPro: boolean;
  totalAnalyses: number;
  successfulAnalyses: number;
}) {
  const stats: Stat[] = [
    {
      label: "Currículos",
      value: String(totalResumes),
      helper: totalResumes === 1 ? "currículo criado" : "currículos criados",
      icon: FileText,
      iconClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    },
    {
      label: "Créditos de IA",
      value: isPro ? "∞" : String(credits),
      helper: isPro ? "plano Pro ativo" : "disponíveis para usar",
      icon: Zap,
      iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "Análises de IA",
      value: String(totalAnalyses),
      helper: "realizadas no total",
      icon: Sparkles,
      iconClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    },
    {
      label: "Taxa de sucesso",
      value: totalAnalyses > 0 ? `${Math.round((successfulAnalyses / totalAnalyses) * 100)}%` : "—",
      helper:
        totalAnalyses > 0
          ? `${successfulAnalyses} de ${totalAnalyses} concluídas`
          : "nenhuma análise ainda",
      icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {stat.value}
              </p>
              <p className="mt-1 truncate text-xs text-slate-400 dark:text-slate-500">{stat.helper}</p>
            </div>
            <div className={cn("shrink-0 rounded-xl p-2.5", stat.iconClass)}>
              <stat.icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
