import { redirect } from 'next/navigation'
import { getPortalContext } from '@/features/auth/services/session'
import { ChangePasswordForm } from '@/features/auth/components/change-password-form'

export default async function CuentaPage() {
  const ctx = await getPortalContext()
  if (!ctx) redirect('/login')

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Mi cuenta</h1>
        <p className="text-sm text-navy-600">{ctx.fullName ?? ctx.email}</p>
      </div>

      <div className="rounded-2xl border border-steel bg-white p-6">
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-navy-400">
          Cambiar contraseña
        </h2>
        <p className="mb-5 text-sm text-navy-600">
          Elige una contraseña segura que no uses en otros sitios.
        </p>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
