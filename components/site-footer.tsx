import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Curriculo<span className="text-emerald-600 dark:text-emerald-400">AI</span>
          </span>

          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            <a href="/#recursos" className="hover:text-slate-900 dark:hover:text-white">
              Recursos
            </a>
            <a href="/#como-funciona" className="hover:text-slate-900 dark:hover:text-white">
              Como funciona
            </a>
            <Link href="/precos" className="hover:text-slate-900 dark:hover:text-white">
              Preços
            </Link>
            <a href="/#faq" className="hover:text-slate-900 dark:hover:text-white">
              FAQ
            </a>
          </nav>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400 dark:border-slate-900 dark:text-slate-600">
          © {new Date().getFullYear()} CurriculoAI. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
