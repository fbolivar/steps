'use client'

import { CheckCircle2, Loader2 } from 'lucide-react'
import type { CmsState } from '@/features/cms/services/actions'

/** Botón de guardar + estado (ok / error), compartido por los formularios CMS. */
export function SaveBar({ state, pending }: { state: CmsState; pending: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
          </>
        ) : (
          'Guardar cambios'
        )}
      </button>
      {state.ok && (
        <span className="flex items-center gap-1 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" /> Guardado
        </span>
      )}
      {state.error && <span className="text-sm text-red-600">{state.error}</span>}
    </div>
  )
}
