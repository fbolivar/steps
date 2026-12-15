'use client'

import { useActionState } from 'react'
import { saveSegmentsAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'

export function SegmentsForm({
  personas,
  empresas,
  colectivos,
}: {
  personas: string
  empresas: string
  colectivos: string
}) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveSegmentsAction, {})
  const fields: { name: 'personas' | 'empresas' | 'colectivos'; label: string; value: string }[] = [
    { name: 'personas', label: 'Personas', value: personas },
    { name: 'empresas', label: 'Empresas', value: empresas },
    { name: 'colectivos', label: 'Colectivos', value: colectivos },
  ]

  return (
    <form action={action} className="space-y-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-1.5 block text-sm font-medium text-navy-900">
            Subtítulo · {f.label}
          </label>
          <textarea id={f.name} name={f.name} defaultValue={f.value} rows={2} className="field" />
        </div>
      ))}
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
