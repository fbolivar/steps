'use client'

import { useActionState, useState, useRef } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown, Loader2, Upload } from 'lucide-react'
import {
  savePartnersAction,
  uploadPartnerLogoAction,
  type CmsState,
} from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { Partner } from '@/shared/constants/site'

/** Resuelve la URL de preview: archivo en /public/logos o URL absoluta. */
function logoSrc(logo?: string): string | null {
  if (!logo) return null
  return logo.startsWith('http') ? logo : `/logos/${logo}`
}

function PartnerRow({
  row,
  index,
  count,
  onPatch,
  onRemove,
  onMove,
}: {
  row: Partner
  index: number
  count: number
  onPatch: (patch: Partial<Partner>) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const src = logoSrc(row.logo)

  async function onPick(file: File) {
    setError(null)
    setUploading(true)
    try {
      const fd = new FormData()
      fd.set('file', file)
      const res = await uploadPartnerLogoAction(fd)
      if (res.error || !res.url) setError(res.error ?? 'No se pudo subir el logo.')
      else onPatch({ logo: res.url })
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="rounded-xl border border-steel p-3">
      {/* Campos que viajan en el submit del formulario padre. */}
      <input type="hidden" name="logo" value={row.logo ?? ''} />
      <input type="hidden" name="dark" value={row.dark ? '1' : '0'} />

      <div className="flex items-center gap-3">
        <span className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-mist">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={row.name} className="max-h-10 max-w-full object-contain" />
          ) : (
            <span className="px-1 text-center text-[0.6rem] text-navy-400">sin logo</span>
          )}
        </span>
        <div className="flex-1">
          <input
            name="name"
            value={row.name}
            onChange={(e) => onPatch({ name: e.target.value })}
            placeholder="Nombre de la aseguradora"
            className="field"
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-steel px-3 py-1.5 text-xs font-medium text-navy-700 hover:border-brand-accent/50 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {row.logo ? 'Cambiar logo' : 'Subir logo'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onPick(f)
          }}
        />
        <label className="inline-flex items-center gap-1.5 text-xs text-navy-500">
          Proporción
          <input
            name="ratio"
            type="number"
            step="0.01"
            min="0"
            value={row.ratio ?? ''}
            onChange={(e) =>
              onPatch({ ratio: e.target.value ? Number(e.target.value) : undefined })
            }
            placeholder="auto"
            className="w-20 rounded-md border border-steel px-2 py-1"
          />
        </label>
        <label className="inline-flex items-center gap-1.5 text-xs text-navy-600">
          <input
            type="checkbox"
            checked={!!row.dark}
            onChange={(e) => onPatch({ dark: e.target.checked })}
          />
          Logo claro (fondo oscuro)
        </label>
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <div className="mt-2 flex items-center gap-3 text-xs text-navy-400">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={index === 0}
          className="inline-flex items-center gap-1 hover:text-navy-700 disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" /> Subir
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={index === count - 1}
          className="inline-flex items-center gap-1 hover:text-navy-700 disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" /> Bajar
        </button>
        {count > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="ml-auto inline-flex items-center gap-1 text-red-600 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" /> Quitar
          </button>
        )}
      </div>
    </div>
  )
}

export function PartnersForm({ partners, count }: { partners: Partner[]; count: string }) {
  const [state, action, pending] = useActionState<CmsState, FormData>(savePartnersAction, {})
  const [rows, setRows] = useState<Partner[]>(partners.length ? partners : [{ name: '' }])

  const patch = (i: number, p: Partial<Partner>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...p } : row)))
  const remove = (i: number) => setRows((r) => r.filter((_, idx) => idx !== i))
  const move = (i: number, dir: -1 | 1) =>
    setRows((r) => {
      const j = i + dir
      if (j < 0 || j >= r.length) return r
      const copy = [...r]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })
  const add = () => setRows((r) => [...r, { name: '' }])

  return (
    <form action={action} className="space-y-3">
      <div className="rounded-xl border border-steel bg-mist/40 p-3">
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          Número de aseguradoras que se muestra en los textos
        </label>
        <input name="count" defaultValue={count} className="field max-w-[8rem]" placeholder="20" />
        <p className="mt-1 text-xs text-navy-400">
          Aparece en «Contamos con N aseguradoras, 2 afianzadoras y una asistencia en viaje…»,
          «Comparamos entre N aseguradoras» y «Ver las N aseguradoras». Es independiente de cuántos
          logos listes abajo.
        </p>
      </div>
      {rows.map((row, i) => (
        <PartnerRow
          key={i}
          row={row}
          index={i}
          count={rows.length}
          onPatch={(p) => patch(i, p)}
          onRemove={() => remove(i)}
          onMove={(dir) => move(i, dir)}
        />
      ))}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
      >
        <Plus className="h-4 w-4" /> Agregar aseguradora
      </button>
      <p className="text-xs text-navy-400">
        La proporción (ancho/alto del logo) iguala el tamaño visual entre logos anchos y compactos;
        déjala en «auto» si no la conoces. «Logo claro» envuelve el logo en una cápsula oscura.
      </p>
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
