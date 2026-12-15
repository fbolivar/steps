import { type NextRequest, NextResponse } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

/**
 * Callback de los enlaces de correo de Supabase Auth (recuperación de clave,
 * confirmación, etc.). Establece la sesión a partir del enlace y redirige al
 * destino interno (`next`). Soporta los dos formatos de enlace:
 *   - token_hash + type  → verifyOtp (plantillas con {{ .TokenHash }})
 *   - code               → exchangeCodeForSession (flujo PKCE)
 *
 * `next` se restringe a rutas internas para evitar open-redirects.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')

  const nextParam = searchParams.get('next') ?? '/recuperar/nueva'
  const next = nextParam.startsWith('/') ? nextParam : '/recuperar/nueva'

  const supabase = await createClient()

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  }

  return NextResponse.redirect(`${origin}/recuperar?error=enlace`)
}
