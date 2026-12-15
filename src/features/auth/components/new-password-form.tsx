'use client'

import { useActionState } from 'react'
import { Loader2 } from 'lucide-react'
import {
  setNewPasswordAction,
  type SetPasswordState,
} from '@/features/auth/services/password-actions'

const inputClass = 'field py-3'

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<SetPasswordState, FormData>(
    setNewPasswordAction,
    {}
  )

  return (
    <form action={action} className="space-y-4">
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
          Confirmar contraseña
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
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
          </>
        ) : (
          'Guardar nueva contraseña'
        )}
      </button>
    </form>
  )
}
