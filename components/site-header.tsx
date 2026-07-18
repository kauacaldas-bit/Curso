import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button-variants";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Curriculo<span className="text-emerald-600 dark:text-emerald-400">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400 md:flex">
          <a href="/#recursos" className="transition-colors hover:text-emerald-600 dark:hover:text-emerald-400">
            Recursos
          </a>
          <a href="/#como-funciona" className="transition-colors hover:text-emerald-600 dark:hover:text-emerald-400">
            Como funciona
          </a>
          <Link href="/precos" className="transition-colors hover:text-emerald-600 dark:hover:text-emerald-400">
            Preços
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/auth/login"
            className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 sm:inline-block"
          >
            Entrar
          </Link>
          <Link
            href="/auth/cadastro"
            className={buttonVariants({ variant: "accent", size: "sm" })}
          >
            Criar grátis
          </Link>
        </div>
      </div>
    </header>
  );
}

