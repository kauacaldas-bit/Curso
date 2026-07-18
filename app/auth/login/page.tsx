'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push('/dashboard')
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos.'
          : 'Não foi possível entrar. Tente novamente.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 md:p-10">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2 text-slate-900 dark:text-slate-100"
        >
          <FileText className="h-6 w-6" aria-hidden="true" />
          <span className="text-lg font-semibold">Currículo IA</span>
        </Link>
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Entrar
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Acesse sua conta para gerenciar seus currículos
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <Input
                label="E-mail"
                type="email"
                placeholder="voce@exemplo.com"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Senha"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" isLoading={isLoading}>
                Entrar
              </Button>
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                Não tem uma conta?{' '}
                <Link
                  href="/auth/cadastro"
                  className="font-medium text-slate-900 underline underline-offset-4 dark:text-slate-100"
                >
                  Criar conta
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
