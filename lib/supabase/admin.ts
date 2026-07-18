import 'server-only'

import { createClient } from '@supabase/supabase-js'

/**
 * Cliente admin (service_role) — EXCLUSIVO para uso server-side.
 * Nunca importar em Client Components: o pacote 'server-only'
 * quebra o build se isso acontecer.
 */
export function createAdminClient() {
  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.')
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
