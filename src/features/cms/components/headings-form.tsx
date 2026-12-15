'use client'

import { useActionState } from 'react'
import { saveHeadingsAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { HeadingField, SectionHeading } from '@/features/cms/services/content'

export type HeadingItem = {
  id: string
  label: string
  group: string
  fields: HeadingField[]
  value: SectionHeading
}

const FIELD_LABEL: Record<HeadingField, string> = {
  eyebrow: 'Antetítulo',
  title: 'Título',
  intro: 'Texto introductorio',
}

export function HeadingsForm({ sections }: { sections: HeadingItem[] }) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveHeadingsAction, {})

  // Agrupa por página (Home / Nosotros) conservando el orden del catálogo.
  const groups: { name: string; items: HeadingItem[] }[] = []
  for (const s of sections) {
    let g = groups.find((x) => x.name === s.group)
    if (!g) {
      g = { name: s.group, items: [] }
      groups.push(g)
    }
    g.items.push(s)
  }

  return (
    <form action={action} className="space-y-6">
      {groups.map((g) => (
        <div key={g.name}>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-navy-400">
            {g.name}
          </h3>
          <div className="space-y-3">
            {g.items.map((s) => (
              <div key={s.id} className="rounded-xl border border-steel p-3">
                <p className="mb-2 text-sm font-semibold text-navy-800">{s.label}</p>
                <div className="space-y-2">
                  {s.fields.map((field) => (
                    <div key={field}>
                      <label className="mb-1 block text-[0.7rem] uppercase tracking-wide text-navy-400">
                        {FIELD_LABEL[field]}
                      </label>
                      {field === 'intro' ? (
                        <textarea
                          name={`${s.id}__${field}`}
                          defaultValue={s.value[field]}
                          rows={2}
                          className="field"
                        />
                      ) : (
                        <input
                          name={`${s.id}__${field}`}
                          defaultValue={s.value[field]}
                          className="field"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
