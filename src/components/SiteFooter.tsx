import Link from 'next/link';
import { buildWhatsAppLink, buildMailtoLink, WHATSAPP_MESSAGES, BOOKER_WHATSAPP_DISPLAY, BOOKER_EMAIL } from '@/lib/integrations/notifications';

const SOCIAL_LINKS: { key: string; label: string; env: string | undefined }[] = [
  { key: 'instagram', label: 'Instagram', env: process.env.NEXT_PUBLIC_INSTAGRAM_URL },
  { key: 'tiktok', label: 'TikTok', env: process.env.NEXT_PUBLIC_TIKTOK_URL },
  { key: 'facebook', label: 'Facebook', env: process.env.NEXT_PUBLIC_FACEBOOK_URL },
  { key: 'youtube', label: 'YouTube', env: process.env.NEXT_PUBLIC_YOUTUBE_URL },
  { key: 'linkedin', label: 'LinkedIn', env: process.env.NEXT_PUBLIC_LINKEDIN_URL },
  { key: 'x', label: 'X', env: process.env.NEXT_PUBLIC_X_URL },
];

export function SiteFooter() {
  const waLink = buildWhatsAppLink(WHATSAPP_MESSAGES.general);
  const configuredSocial = SOCIAL_LINKS.filter((s) => s.env);

  return (
    <footer className="bg-booker-navy text-booker-white mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="font-display text-2xl font-bold mb-1">booker</div>
          <p className="text-xs font-semibold text-booker-green mb-2">We Get The Job Done</p>
          <p className="text-sm text-booker-white/70">May Pen &amp; Clarendon · Mandeville &amp; Manchester</p>
          <p className="text-xs text-booker-white/50 mt-1">St. Catherine — join the waitlist</p>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-booker-white/90">Customers</div>
          <ul className="space-y-2 text-sm text-booker-white/70">
            <li><Link href="/services" className="hover:text-white focus-ring rounded">Book a service</Link></li>
            <li><Link href="/pricing" className="hover:text-white focus-ring rounded">Pricing</Link></li>
            <li><Link href="/quote" className="hover:text-white focus-ring rounded">Request a quote</Link></li>
            <li><Link href="/safety" className="hover:text-white focus-ring rounded">Safety &amp; trust</Link></li>
            <li><Link href="/referrals" className="hover:text-white focus-ring rounded">Refer a friend</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-booker-white/90">Booker Pros</div>
          <ul className="space-y-2 text-sm text-booker-white/70">
            <li><Link href="/agents" className="hover:text-white focus-ring rounded">Become a Booker Pro</Link></li>
            <li><Link href="/provider-standards" className="hover:text-white focus-ring rounded">Provider standards</Link></li>
            <li><Link href="/safeguarding" className="hover:text-white focus-ring rounded">Safeguarding</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-booker-white/90">Business</div>
          <ul className="space-y-2 text-sm text-booker-white/70">
            <li><Link href="/business" className="hover:text-white focus-ring rounded">Booker Business</Link></li>
            <li><Link href="/students" className="hover:text-white focus-ring rounded">Student laundry</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-booker-white/90">Support</div>
          <ul className="space-y-2 text-sm text-booker-white/70">
            <li><Link href="/help" className="hover:text-white focus-ring rounded">Help centre</Link></li>
            <li><a href={waLink} target="_blank" rel="noreferrer" className="hover:text-white focus-ring rounded">WhatsApp {BOOKER_WHATSAPP_DISPLAY}</a></li>
            <li><a href={buildMailtoLink('Booker support')} className="hover:text-white focus-ring rounded break-all">{BOOKER_EMAIL}</a></li>
            <li><Link href="/terms" className="hover:text-white focus-ring rounded">Terms of service</Link></li>
            <li><Link href="/privacy" className="hover:text-white focus-ring rounded">Privacy policy</Link></li>
          </ul>
        </div>
      </div>
      {configuredSocial.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-6 flex gap-4 text-sm text-booker-white/70">
          {configuredSocial.map((s) => (
            <a key={s.key} href={s.env} target="_blank" rel="noreferrer" className="hover:text-white focus-ring rounded">{s.label}</a>
          ))}
        </div>
      )}
      <div className="border-t border-white/10 py-4 text-center text-xs text-booker-white/50">
        © {new Date().getFullYear()} Booker Jamaica. All bookings shown in demo mode use sample data.
      </div>
    </footer>
  );
}
