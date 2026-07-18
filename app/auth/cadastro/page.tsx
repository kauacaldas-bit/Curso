'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function CadastroPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (password !== repeatPassword) {
      setError('As senhas não coincidem.')
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
            `${window.location.origin}/auth/callback`,
          data: {
            full_name: fullName,
          },
        },
      })
      if (error) throw error
      router.push('/auth/confirmacao')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      if (message.includes('already registered')) {
        setError('Este e-mail já está cadastrado.')
      } else if (message.includes('invalid')) {
        setError('E-mail inválido. Verifique o endereço digitado.')
      } else if (message.toLowerCase().includes('password')) {
        setError('Senha fraca. Use pelo menos 6 caracteres.')
      } else {
        setError(message || 'Não foi possível criar a conta. Tente novamente.')
      }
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
              Criar conta
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Comece a criar currículos otimizados com IA
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="flex flex-col gap-4">
              <Input
                label="Nome completo"
                type="text"
                placeholder="Seu nome"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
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
                minLength={6}
                autoComplete="new-password"
                hint="Mínimo de 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                label="Repetir senha"
                type="password"
                required
                autoComplete="new-password"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
              />
              {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" isLoading={isLoading}>
                Criar conta
              </Button>
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                Já tem uma conta?{' '}
                <Link
                  href="/auth/login"
                  className="font-medium text-slate-900 underline underline-offset-4 dark:text-slate-100"
                >
                  Entrar
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
