'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Loader2, MailCheck } from 'lucide-react'
import {
  requestPasswordResetAction,
  type RequestResetState,
} from '@/features/auth/services/password-actions'

const inputClass = 'field py-3'

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<RequestResetState, FormData>(
    requestPasswordResetAction,
    {}
  )

  if (state.ok) {
    return (
      <div className="space-y-4 text-center">
        <MailCheck className="mx-auto h-10 w-10 text-brand-accent" />
        <p className="text-sm text-navy-700">
          Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña.
          Revisa tu bandeja (y la carpeta de spam).
        </p>
        <Link href="/login" className="btn-outline w-full">
          Volver a iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy-900">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          placeholder="tu@correo.com"
        />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Enviando…
          </>
        ) : (
          'Enviar enlace de recuperación'
        )}
      </button>
      <Link href="/login" className="block text-center text-sm text-brand-primary hover:underline">
        Volver a iniciar sesión
      </Link>
    </form>
  )
}
