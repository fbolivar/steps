import type { Metadata } from 'next'
import { Logo } from '@/shared/components/logo'
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form'
import { getActiveTenant } from '@/shared/lib/tenant'

export const metadata: Metadata = {
  title: 'Recuperar contraseña',
  robots: { index: false, follow: false },
}

export default async function RecuperarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const tenant = await getActiveTenant()

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mist px-4">
      <span aria-hidden="true" className="texture-huellas absolute inset-0 text-brand-primary opacity-[0.05]" />
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-steel bg-white p-8 shadow-card sm:p-10">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-brand-accent" />
        <div className="mb-8">
          <Logo tenant={tenant} variant="vertical" className="mx-auto flex w-fit" />
          <h1 className="mt-6 text-center text-3xl text-navy-900">Recuperar contraseña</h1>
          <p className="mt-1 text-center text-sm text-navy-600">
            Te enviaremos un enlace para crear una nueva.
          </p>
        </div>
        {error === 'enlace' && (
          <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            El enlace expiró o ya se usó. Solicita uno nuevo.
          </p>
        )}
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
