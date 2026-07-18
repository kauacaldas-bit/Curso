import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'

export const metadata = {
  title: 'Confirme seu e-mail | Currículo IA',
}

export default function ConfirmacaoPage() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
              <MailCheck
                className="h-6 w-6 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Verifique seu e-mail
            </h1>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Sua conta foi criada. Enviamos um link de confirmação para o seu
              e-mail — clique nele para ativar sua conta e acessar o painel.
            </p>
            <Link
              href="/auth/login"
              className="mt-4 inline-block text-sm font-medium text-slate-900 underline underline-offset-4 dark:text-slate-100"
            >
              Voltar para o login
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
