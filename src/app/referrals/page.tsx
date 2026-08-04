'use client';

import { buildWhatsAppLink } from '@/lib/integrations/notifications';
import { useAuth } from '@/lib/auth/demo-auth';

export default function ReferralsPage() {
  const { user } = useAuth();
  const code = user ? `${user.name.split(' ')[0].toUpperCase()}-${user.id.slice(-4).toUpperCase()}` : 'SIGN-IN-FIRST';
  const link = `https://booker.jm/r/${code}`;

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-12 text-center">
      <h1 className="font-display text-3xl font-semibold text-booker-navy">Refer a friend</h1>
      <p className="text-booker-grey mt-2">Share your code. When a friend completes their first booking, you both get wallet credit.</p>
      <div className="card p-6 mt-8">
        <div className="text-xs text-booker-grey">Your referral code</div>
        <div className="font-display text-2xl font-semibold text-booker-navy mt-1">{code}</div>
        <div className="flex justify-center gap-3 mt-4">
          <a href={buildWhatsAppLink(`Try Booker! Use my code ${code} for laundry credit: ${link}`)} target="_blank" rel="noreferrer" className="btn-primary text-sm py-2">
            Share on WhatsApp
          </a>
        </div>
      </div>
      <p className="text-xs text-booker-grey mt-6">
        Credits expire after 90 days and are limited to one redemption per new customer to prevent abuse.
      </p>
    </div>
  );
}
