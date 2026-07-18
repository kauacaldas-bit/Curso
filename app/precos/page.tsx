import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-variants";

export const metadata: Metadata = {
  title: "Preços",
  description:
    "Planos simples e transparentes: comece grátis, pague só pelo que usar ou assine o Pro para acesso ilimitado à IA.",
  alternates: { canonical: "/precos" },
};

const PLANS = [
  {
    name: "Grátis",
    price: "R$ 0",
    period: "para sempre",
    description: "Para criar e organizar seus currículos sem pressa.",
    cta: "Começar grátis",
    highlighted: false,
    features: [
      { label: "Currículos ilimitados", included: true },
      { label: "Editor com preview em tempo real", included: true },
      { label: "Link público de compartilhamento", included: true },
      { label: "5 melhorias de texto com IA", included: true },
      { label: "Download em PDF sem marca d'água", included: false },
      { label: "Carta de apresentação com IA", included: false },
    ],
  },
  {
    name: "Pro",
    price: "R$ 29",
    period: "/mês",
    description: "Para quem está buscando vaga ativamente agora.",
    cta: "Assinar Pro",
    highlighted: true,
    features: [
      { label: "Tudo do plano Grátis", included: true },
      { label: "IA ilimitada em todos os campos", included: true },
      { label: "Download em PDF sem marca d'água", included: true },
      { label: "Carta de apresentação com IA", included: true },
      { label: "Templates exclusivos", included: true },
      { label: "Estatísticas de visualizações", included: true },
    ],
  },
  {
    name: "Créditos avulsos",
    price: "R$ 9",
    period: "pacote de 10",
    description: "Pague só pelo que usar, sem assinatura mensal.",
    cta: "Comprar créditos",
    highlighted: false,
    features: [
      { label: "10 créditos de IA", included: true },
      { label: "Sem validade / sem mensalidade", included: true },
      { label: "1 download sem marca d'água por crédito", included: true },
      { label: "Templates exclusivos", included: false },
      { label: "Estatísticas de visualizações", included: false },
      { label: "Suporte prioritário", included: false },
    ],
  },
] as const;

export default function PrecosPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center motion-safe:animate-fade-in-up">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Preços simples e transparentes
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Comece de graça. Faça upgrade só quando sentir que a IA está
            valendo cada centavo.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3 lg:items-start">
          {PLANS.map((plan, i) => (
            <Card
              key={plan.name}
              className={
                plan.highlighted
                  ? "motion-safe:animate-fade-in-up relative border-emerald-600 p-8 shadow-xl shadow-emerald-600/10 ring-2 ring-emerald-600 lg:-translate-y-4 dark:border-emerald-500 dark:ring-emerald-500"
                  : "motion-safe:animate-fade-in-up p-8"
              }
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white dark:bg-emerald-500">
                  Mais popular
                </span>
              )}

              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {plan.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
                {plan.description}
              </p>

              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {plan.price}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-500">
                  {plan.period}
                </span>
              </p>

              <Link
                href="/dashboard"
                className={buttonVariants({
                  size: "lg",
                  variant: plan.highlighted ? "accent" : "outline",
                  className: "mt-6 w-full",
                })}
              >
                {plan.cta}
              </Link>

              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li key={f.label} className="flex items-start gap-2.5 text-sm">
                    {f.included ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Minus className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-700" aria-hidden="true" />
                    )}
                    <span
                      className={
                        f.included
                          ? "text-slate-700 dark:text-slate-300"
                          : "text-slate-400 dark:text-slate-600"
                      }
                    >
                      {f.label}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-slate-400 dark:text-slate-600">
          Pagamento processado com segurança. Cancele quando quiser, sem
          burocracia.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
