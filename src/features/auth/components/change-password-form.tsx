'use client'

import { useActionState, useEffect, useRef } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import {
  changePasswordAction,
  type ChangePasswordState,
} from '@/features/auth/services/password-actions'

const inputClass = 'field py-3'

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<ChangePasswordState, FormData>(
    changePasswordAction,
    {}
  )
  const formRef = useRef<HTMLFormElement>(null)

  // Al cambiarla con éxito, limpiamos los campos.
  useEffect(() => {
    if (state.ok) formRef.current?.reset()
  }, [state.ok])

  return (
    <form ref={formRef} action={action} className="max-w-md space-y-4">
      <div>
        <label htmlFor="current" className="mb-1.5 block text-sm font-medium text-navy-900">
          Contraseña actual
        </label>
        <input
          id="current"
          name="current"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
          placeholder="••••••••"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-navy-900">
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
          placeholder="••••••••"
        />
        <p className="mt-1 text-xs text-navy-400">Mínimo 8 caracteres.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium text-navy-900">
          Confirmar nueva contraseña
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
          placeholder="••••••••"
        />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && (
        <p className="flex items-center gap-2 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" /> Contraseña actualizada correctamente.
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
          </>
        ) : (
          'Cambiar contraseña'
        )}
      </button>
    </form>
  )
}
