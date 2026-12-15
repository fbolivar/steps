'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Upload, RotateCcw } from 'lucide-react'
import {
  uploadImageAction,
  resetImageAction,
  type CmsState,
} from '@/features/cms/services/actions'

export function ImageSlotForm({
  slot,
  label,
  currentUrl,
  isCustom,
}: {
  slot: string
  label: string
  currentUrl: string
  isCustom: boolean
}) {
  const router = useRouter()
  const [upState, upload, uploading] = useActionState<CmsState, FormData>(uploadImageAction, {})
  const [resState, reset, resetting] = useActionState<CmsState, FormData>(resetImageAction, {})
  const fileRef = useRef<HTMLInputElement>(null)

  // Al subir/restablecer con éxito, recarga para ver la nueva imagen.
  useEffect(() => {
    if (upState.ok || resState.ok) router.refresh()
  }, [upState.ok, resState.ok, router])

  const error = upState.error ?? resState.error

  return (
    <div className="rounded-xl border border-steel p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-navy-900">{label}</span>
        {isCustom && (
          <span className="rounded-full bg-brand-accent/10 px-2 py-0.5 text-xs font-medium text-brand-accent">
            Personalizada
          </span>
        )}
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={currentUrl}
        alt={label}
        className="mb-3 aspect-[16/9] w-full rounded-lg border border-steel object-cover"
      />

      <form action={upload} className="space-y-2">
        <input type="hidden" name="slot" value={slot} />
        <input
          ref={fileRef}
          type="file"
          name="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          required
          className="block w-full text-sm text-navy-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-brand-accent"
        />
        <div className="flex items-center gap-2">
          <button type="submit" disabled={uploading} className="btn-primary px-3 py-1.5 text-sm">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Subiendo…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" /> Subir
              </>
            )}
          </button>
        </div>
      </form>

      {isCustom && (
        <form action={reset} className="mt-2">
          <input type="hidden" name="slot" value={slot} />
          <button
            type="submit"
            disabled={resetting}
            className="inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:text-brand-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restablecer la imagen por defecto
          </button>
        </form>
      )}

      <p className="mt-2 text-xs text-navy-400">PNG, JPG, WEBP, GIF o AVIF · máx. 5 MB.</p>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}
