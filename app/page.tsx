import type { Metadata } from "next";
import Link from "next/link";
import {
  Bot,
  Sparkles,
  Eye,
  FileDown,
  Link2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-variants";

export const metadata: Metadata = {
  title: "Currículo otimizado para ATS com IA em 5 minutos",
  description:
    "Crie um currículo profissional, otimizado para os robôs de recrutamento (ATS), com melhorias de texto por IA. Comece grátis.",
  openGraph: {
    title: "CurriculoAI — Currículo otimizado para ATS com IA",
    description:
      "Crie um currículo profissional, otimizado para os robôs de recrutamento (ATS), com melhorias de texto por IA.",
    type: "website",
  },
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: Bot,
    title: "Otimização ATS completa",
    desc: "Formatação limpa, lida perfeitamente por softwares de triagem como Gupy, Greenhouse e Workday.",
  },
  {
    icon: Sparkles,
    title: "Melhoria de texto com IA",
    desc: "Transforme descrições simples em conquistas profissionais com um clique.",
  },
  {
    icon: Eye,
    title: "Preview em tempo real",
    desc: "Veja exatamente como seu currículo fica enquanto preenche as informações.",
  },
  {
    icon: FileDown,
    title: "Download em PDF limpo",
    desc: "Arquivo leve, com fontes profissionais e no formato correto para RH.",
  },
  {
    icon: Link2,
    title: "Link de compartilhamento",
    desc: "Página pública exclusiva para enviar direto no WhatsApp ou LinkedIn.",
  },
  {
    icon: ShieldCheck,
    title: "Privacidade garantida",
    desc: "Seus dados ficam privados por padrão — você decide o que publicar.",
  },
] as const;

const STEPS = [
  {
    step: "01",
    title: "Preencha o básico",
    desc: "Nome, contato e experiências — sem se preocupar com o texto perfeito ainda.",
  },
  {
    step: "02",
    title: "Deixe a IA lapidar",
    desc: "Selecione qualquer trecho e peça uma melhoria. A IA reescreve com linguagem profissional.",
  },
  {
    step: "03",
    title: "Baixe e candidate-se",
    desc: "Exporte o PDF pronto para anexar nas vagas, ou envie seu link público.",
  },
] as const;

// Depoimentos de exemplo — substituir por avaliações reais quando disponíveis.
const TESTIMONIALS = [
  {
    name: "Marina S.",
    role: "Analista de Logística",
    quote:
      "Reescrevi meu currículo em uma tarde e comecei a receber retorno de recrutadores na mesma semana.",
  },
  {
    name: "Diego A.",
    role: "Desenvolvedor Jr.",
    quote:
      "A sugestão de texto da IA deixou minhas experiências muito mais claras do que eu conseguiria sozinho.",
  },
  {
    name: "Carla M.",
    role: "Consultora de Vendas",
    quote:
      "O link público facilitou muito — mando direto no WhatsApp do recrutador sem precisar anexar arquivo.",
  },
] as const;

const FAQ = [
  {
    q: "O CurriculoAI é realmente gratuito?",
    a: "Sim. Criar e editar currículos é grátis. Você só paga se quiser usar recursos extras de IA além dos créditos iniciais ou baixar sem marca d'água.",
  },
  {
    q: "Meu currículo passa nos sistemas de triagem (ATS)?",
    a: "A estrutura é pensada para ser lida corretamente por softwares de recrutamento comuns, evitando elementos que costumam quebrar a leitura automática, como colunas complexas ou ícones no lugar de texto.",
  },
  {
    q: "Como funciona a parte de Inteligência Artificial?",
    a: "Você seleciona um trecho do seu currículo e escolhe uma ação (melhorar, resumir, traduzir, etc). A IA reescreve o texto mantendo suas informações, com linguagem mais profissional.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim, não há fidelidade. Planos pagos podem ser cancelados a qualquer momento e o acesso permanece até o fim do período já pago.",
  },
  {
    q: "Meus dados estão seguros?",
    a: "Seus currículos são privados por padrão. Só ficam visíveis publicamente se você mesmo ativar o compartilhamento.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <SiteHeader />

      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 text-center sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="mx-auto max-w-3xl motion-safe:animate-fade-in-up">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-400">
            ✨ Atualizado para o mercado de 2026
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white">
            Crie seu currículo perfeito e{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              otimizado para ATS
            </span>{" "}
            com IA em 5 minutos
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Não perca mais vagas por causa de filtros automáticos de RH. Nossa
            inteligência artificial ajusta seu currículo para passar nos
            robôs e conquistar entrevistas.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className={buttonVariants({
                variant: "accent",
                size: "lg",
                className: "w-full shadow-lg shadow-emerald-600/20 sm:w-auto",
              })}
            >
              Começar agora grátis
            </Link>
            <Link
              href="/precos"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              Ver preços
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-400 dark:text-slate-600">
            Sem cartão de crédito. Crie e edite quantos currículos quiser.
          </p>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="border-y border-slate-100 bg-slate-50 py-20 dark:border-slate-900 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Da página em branco à entrevista, em 3 passos
            </h2>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map((item, i) => (
              <div
                key={item.step}
                className="motion-safe:animate-fade-in-up text-center"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  {item.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Desenvolvido para você ser contratado rápido
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              Tudo o que você precisa para se destacar nos processos
              seletivos modernos.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => (
              <Card
                key={feature.title}
                className="motion-safe:animate-fade-in-up p-6 transition-shadow hover:shadow-md"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <feature.icon
                  className="h-9 w-9 rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* DEPOIMENTOS */}
      <section className="border-y border-slate-100 bg-slate-50 py-20 dark:border-slate-900 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Quem usou, recomenda
            </h2>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <Card key={t.name} className="p-6">
                <div className="flex gap-0.5 text-amber-400" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                  {t.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-500">{t.role}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Perguntas frequentes
          </h2>

          <div className="mt-10 divide-y divide-slate-200 dark:divide-slate-800">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-left text-sm font-medium text-slate-900 marker:content-none dark:text-white">
                  {item.q}
                  <span className="ml-4 shrink-0 text-slate-400 transition-transform group-open:rotate-45 dark:text-slate-600">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="bg-slate-900 dark:bg-black">
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            A próxima vaga pode ser sua.
          </h2>
          <p className="mt-3 text-slate-300">
            Enquanto você lê isto, alguém está enviando um currículo melhor
            formatado para a mesma vaga. Comece o seu agora — é grátis.
          </p>
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "accent", size: "lg", className: "mt-8" })}
          >
            Começar agora grátis
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
