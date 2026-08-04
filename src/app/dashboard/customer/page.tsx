'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RoleGuard } from '@/components/RoleGuard';
import { Booking, QuoteRequest } from '@/types';
import { listBookings, STAGE_LABELS } from '@/lib/db/bookings';
import { laundryServices } from '@/lib/data/services';
import { formatJmd } from '@/lib/pricing/calculate';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/integrations/notifications';
import { listQuoteRequests } from '@/lib/db/quotes';
import { useAuth } from '@/lib/auth/demo-auth';

function CustomerDashboardInner() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [requests, setRequests] = useState<QuoteRequest[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    setBookings(listBookings());
    setRequests(listQuoteRequests().filter((r) => r.customerId === (user?.id ?? 'user-customer-demo')));
  }, [user]);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="font-display text-3xl font-semibold text-booker-navy">My bookings</h1>
        <div className="flex gap-2">
          <Link href="/quote" className="btn-secondary text-sm py-2.5">Request a quote</Link>
          <Link href="/book" className="btn-primary text-sm py-2.5">Book again</Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <div className="card p-4">
          <div className="text-xs text-booker-grey">Wallet balance</div>
          <div className="text-xl font-semibold text-booker-navy mt-1">J$0</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-booker-grey">Total bookings</div>
          <div className="text-xl font-semibold text-booker-navy mt-1">{bookings.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-booker-grey">Referral code</div>
          <div className="text-xl font-semibold text-booker-navy mt-1">MDVL-DEMO</div>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {bookings.length === 0 && (
          <div className="card p-8 text-center text-booker-grey">
            No bookings yet on this device.{' '}
            <Link href="/services/laundry" className="underline text-booker-blue">Book your first laundry pickup</Link>.
          </div>
        )}
        {bookings.map((b) => {
          const service = laundryServices.find((s) => s.id === b.serviceId);
          return (
            <div key={b.id} className="card p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-booker-navy">{service?.name}</div>
                <div className="text-xs text-booker-grey mt-0.5">
                  {b.bookingNumber} · {new Date(b.scheduledFor).toLocaleDateString('en-JM')} · {STAGE_LABELS[b.stage]}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-semibold text-booker-blue">{formatJmd(b.price.totalJmd)}</span>
                <Link href={`/track/${b.id}`} className="btn-ghost text-sm py-2">Track</Link>
              </div>
            </div>
          );
        })}
      </div>

      {requests.length > 0 && (
        <>
          <h2 className="font-display text-lg font-semibold text-booker-navy mt-10">My quote requests</h2>
          <div className="mt-4 space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="card p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-booker-navy">{r.title}</div>
                  <div className="text-xs text-booker-grey mt-0.5 capitalize">{r.status} · {r.community}, {r.parish}</div>
                </div>
                <Link href={`/quote/${r.id}`} className="btn-ghost text-sm py-2">View quotes</Link>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="mt-10">
        <a href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)} target="_blank" rel="noreferrer" className="btn-secondary text-sm">
          Contact support on WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function CustomerDashboardPage() {
  return (
    <RoleGuard role="customer">
      <CustomerDashboardInner />
    </RoleGuard>
  );
}
