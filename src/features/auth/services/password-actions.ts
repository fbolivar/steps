'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

/**
 * Flujo de contraseñas del portal:
 *  - requestPasswordResetAction: envía el correo de recuperación (olvidé mi clave).
 *  - setNewPasswordAction: fija la nueva clave tras abrir el enlace del correo
 *    (hay sesión de recovery establecida por /auth/confirmar).
 *  - changePasswordAction: cambia la clave estando autenticado, verificando la
 *    clave actual antes de reemplazarla.
 *
 * Reglas comunes: nunca revelamos si un correo existe, y traducimos los errores
 * de Supabase (incluida la protección de contraseñas filtradas) a mensajes claros.
 */

const MIN = 8
const passwordRules = z
  .string()
  .min(MIN, `La contraseña debe tener al menos ${MIN} caracteres.`)

/** Origen público para armar el enlace del correo (prod o localhost). */
async function resolveOrigin(): Promise<string> {
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  const proto = h.get('x-forwarded-proto') ?? 'https'
  if (host) return `${proto}://${host}`
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
}

/** Mensaje amable para los errores típicos de Supabase al fijar contraseña. */
function friendlyPasswordError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('weak') || m.includes('pwned') || m.includes('compromis') || m.includes('leaked')) {
    return 'Esa contraseña aparece en filtraciones conocidas o es demasiado débil. Elige una más segura.'
  }
  if (m.includes('should be different') || m.includes('different from the old')) {
    return 'La nueva contraseña debe ser distinta de la actual.'
  }
  if (m.includes('at least')) {
    return `La contraseña debe tener al menos ${MIN} caracteres.`
  }
  return 'No se pudo actualizar la contraseña. Inténtalo de nuevo.'
}

// ---------------------------------------------------------------------------
// 1. Solicitar recuperación (olvidé mi contraseña)
// ---------------------------------------------------------------------------

export type RequestResetState = { ok?: boolean; error?: string }

export async function requestPasswordResetAction(
  _prev: RequestResetState,
  formData: FormData
): Promise<RequestResetState> {
  const email = z.string().email().safeParse(formData.get('email'))
  if (!email.success) {
    return { error: 'Ingresa un correo válido.' }
  }

  const supabase = await createClient()
  const origin = await resolveOrigin()
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${origin}/auth/confirmar?next=/recuperar/nueva`,
  })

  // Respuesta uniforme: no revelamos si el correo tiene cuenta.
  return { ok: true }
}

// ---------------------------------------------------------------------------
// 2. Fijar nueva contraseña desde el enlace de recuperación
// ---------------------------------------------------------------------------

const NewPasswordSchema = z
  .object({
    password: passwordRules,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirm'],
  })

export type SetPasswordState = { error?: string }

export async function setNewPasswordAction(
  _prev: SetPasswordState,
  formData: FormData
): Promise<SetPasswordState> {
  const parsed = NewPasswordSchema.safeParse({
    password: formData.get('password'),
    confirm: formData.get('confirm'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'El enlace expiró o no es válido. Solicita uno nuevo.' }
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) {
    return { error: friendlyPasswordError(error.message) }
  }

  redirect('/portal')
}

// ---------------------------------------------------------------------------
// 3. Cambiar contraseña estando autenticado
// ---------------------------------------------------------------------------

const ChangePasswordSchema = z
  .object({
    current: z.string().min(1, 'Ingresa tu contraseña actual.'),
    password: passwordRules,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Las contraseñas nuevas no coinciden.',
    path: ['confirm'],
  })

export type ChangePasswordState = { ok?: boolean; error?: string }

export async function changePasswordAction(
  _prev: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const parsed = ChangePasswordSchema.safeParse({
    current: formData.get('current'),
    password: formData.get('password'),
    confirm: formData.get('confirm'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' }
  }

  // Verifica la contraseña actual re-autenticando.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current,
  })
  if (signInError) {
    return { error: 'La contraseña actual no es correcta.' }
  }

  if (parsed.data.password === parsed.data.current) {
    return { error: 'La nueva contraseña debe ser distinta de la actual.' }
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) {
    return { error: friendlyPasswordError(error.message) }
  }

  return { ok: true }
}
