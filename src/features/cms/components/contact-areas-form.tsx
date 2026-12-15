'use client'

import { useActionState, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { saveContactAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { ContactArea } from '@/features/cms/services/content'

export function ContactAreasForm({ areas }: { areas: ContactArea[] }) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveContactAction, {})
  const [rows, setRows] = useState<ContactArea[]>(
    areas.length ? areas : [{ area: '', email: '' }]
  )

  const update = (i: number, patch: Partial<ContactArea>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)))
  const remove = (i: number) => setRows((r) => r.filter((_, idx) => idx !== i))
  const add = () => setRows((r) => [...r, { area: '', email: '' }])

  return (
    <form action={action} className="space-y-4">
      {rows.map((row, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-xl border border-steel p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-navy-600">Área</label>
            <input
              name="area"
              value={row.area}
              onChange={(e) => update(i, { area: e.target.value })}
              placeholder="Gerencia"
              className="field"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-navy-600">Correo</label>
            <input
              name="email"
              type="email"
              value={row.email}
              onChange={(e) => update(i, { email: e.target.value })}
              placeholder="area@stepseguros.com"
              className="field"
            />
          </div>
          {rows.length > 1 && (
            <button
              type="button"
              onClick={() => remove(i)}
              className="inline-flex h-10 items-center gap-1 text-xs text-red-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Quitar
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
      >
        <Plus className="h-4 w-4" /> Agregar buzón
      </button>
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
