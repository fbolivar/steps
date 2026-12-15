'use client'

import { useActionState } from 'react'
import { saveInstitutionalAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'

const inputClass = 'field'

export function InstitutionalForm({
  tagline,
  mision,
  vision,
}: {
  tagline: string
  mision: string
  vision: string
}) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveInstitutionalAction, {})

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="tagline" className="mb-1.5 block text-sm font-medium text-navy-900">
          Lema (tagline)
        </label>
        <input id="tagline" name="tagline" defaultValue={tagline} className={inputClass} />
      </div>
      <div>
        <label htmlFor="mision" className="mb-1.5 block text-sm font-medium text-navy-900">
          Misión
        </label>
        <textarea id="mision" name="mision" defaultValue={mision} rows={4} className={inputClass} />
      </div>
      <div>
        <label htmlFor="vision" className="mb-1.5 block text-sm font-medium text-navy-900">
          Visión
        </label>
        <textarea id="vision" name="vision" defaultValue={vision} rows={4} className={inputClass} />
      </div>
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
