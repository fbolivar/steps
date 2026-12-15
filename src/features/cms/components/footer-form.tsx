'use client'

import { useActionState } from 'react'
import { saveFooterAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { SocialLinks } from '@/features/cms/services/content'

export function FooterForm({
  social,
  footerTagline,
  legal,
}: {
  social: SocialLinks
  footerTagline: string
  legal: string
}) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveFooterAction, {})

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          Facebook (URL)
        </label>
        <input
          name="facebook"
          type="url"
          defaultValue={social.facebook}
          placeholder="https://facebook.com/tu-pagina"
          className="field"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          Instagram (URL)
        </label>
        <input
          name="instagram"
          type="url"
          defaultValue={social.instagram}
          placeholder="https://instagram.com/tu-cuenta"
          className="field"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          LinkedIn (URL)
        </label>
        <input
          name="linkedin"
          type="url"
          defaultValue={social.linkedin}
          placeholder="https://linkedin.com/company/tu-empresa"
          className="field"
        />
      </div>
      <p className="text-xs text-navy-400">
        Deja un campo vacío para ocultar ese ícono. Las URLs deben empezar por https://
      </p>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          Lema del pie
        </label>
        <textarea name="footerTagline" defaultValue={footerTagline} rows={2} className="field" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-navy-400">
          Línea legal
        </label>
        <input name="legal" defaultValue={legal} className="field" />
      </div>

      <SaveBar state={state} pending={pending} />
    </form>
  )
}
