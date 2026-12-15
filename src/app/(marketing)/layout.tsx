import { Header } from '@/shared/components/header'
import { Footer } from '@/shared/components/footer'
import { ChatWidget } from '@/features/chat/components/chat-widget'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getSiteChrome } from '@/features/cms/services/content'
import { FEATURES } from '@/shared/constants/site'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getActiveTenant()
  const chrome = await getSiteChrome(tenant.id)

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        tenant={{
          nombre_comercial: tenant.nombre_comercial,
          logo_url: tenant.logo_url,
          slug: tenant.slug,
          whatsapp_number: tenant.whatsapp_number,
          contact_email: tenant.contact_email,
          address: tenant.address,
        }}
        navLinks={chrome.navLinks}
        social={chrome.social}
      />
      <main className="flex-1">{children}</main>
      <Footer
        tenant={tenant}
        navLinks={chrome.navLinks}
        services={chrome.footerServices}
        tagline={chrome.footerTagline}
        legal={chrome.legalLine}
        social={chrome.social}
      />
      {FEATURES.chat && (
        <ChatWidget tenantName={tenant.nombre_comercial} whatsappNumber={tenant.whatsapp_number} />
      )}
    </div>
  )
}
