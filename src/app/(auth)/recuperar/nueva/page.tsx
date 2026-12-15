import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/shared/components/logo'
import { NewPasswordForm } from '@/features/auth/components/new-password-form'
import { getActiveTenant } from '@/shared/lib/tenant'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Nueva contraseña',
  robots: { index: false, follow: false },
}

export default async function NuevaPasswordPage() {
  const tenant = await getActiveTenant()

  // El enlace del correo (vía /auth/confirmar) deja una sesión de recovery.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mist px-4">
      <span aria-hidden="true" className="texture-huellas absolute inset-0 text-brand-primary opacity-[0.05]" />
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-steel bg-white p-8 shadow-card sm:p-10">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-brand-accent" />
        <div className="mb-8">
          <Logo tenant={tenant} variant="vertical" className="mx-auto flex w-fit" />
          <h1 className="mt-6 text-center text-3xl text-navy-900">Nueva contraseña</h1>
          <p className="mt-1 text-center text-sm text-navy-600">
            {user ? 'Crea una contraseña nueva para tu cuenta.' : 'El enlace no es válido o expiró.'}
          </p>
        </div>
        {user ? (
          <NewPasswordForm />
        ) : (
          <Link href="/recuperar" className="btn-primary w-full">
            Solicitar un enlace nuevo
          </Link>
        )}
      </div>
    </div>
  )
}
