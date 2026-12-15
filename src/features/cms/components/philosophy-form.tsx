'use client'

import { useActionState, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { savePhilosophyAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { PhilosophyItem } from '@/features/cms/services/content'

export function PhilosophyForm({ items }: { items: PhilosophyItem[] }) {
  const [state, action, pending] = useActionState<CmsState, FormData>(savePhilosophyAction, {})
  const [rows, setRows] = useState<PhilosophyItem[]>(
    items.length ? items : [{ title: '', body: '' }]
  )

  const update = (i: number, patch: Partial<PhilosophyItem>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)))
  const remove = (i: number) => setRows((r) => r.filter((_, idx) => idx !== i))
  const add = () => setRows((r) => [...r, { title: '', body: '' }])

  return (
    <form action={action} className="space-y-4">
      {rows.map((row, i) => (
        <div key={i} className="rounded-xl border border-steel p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-navy-400">
              Pilar {i + 1}
            </span>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => remove(i)}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Quitar
              </button>
            )}
          </div>
          <input
            name="title"
            value={row.title}
            onChange={(e) => update(i, { title: e.target.value })}
            placeholder="Título"
            className="field mb-2"
          />
          <textarea
            name="body"
            value={row.body}
            onChange={(e) => update(i, { body: e.target.value })}
            placeholder="Descripción"
            rows={2}
            className="field"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
      >
        <Plus className="h-4 w-4" /> Agregar pilar
      </button>
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
