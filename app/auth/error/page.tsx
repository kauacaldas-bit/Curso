import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'

export const metadata = {
  title: 'Erro de autenticação | Currículo IA',
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
              <AlertTriangle
                className="h-6 w-6 text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Algo deu errado
            </h1>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {params?.error
                ? `Erro: ${params.error}`
                : 'Ocorreu um erro durante a autenticação.'}
            </p>
            <Link
              href="/auth/login"
              className="mt-4 inline-block text-sm font-medium text-slate-900 underline underline-offset-4 dark:text-slate-100"
            >
              Tentar novamente
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
