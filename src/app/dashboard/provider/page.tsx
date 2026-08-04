'use client';

import { useEffect, useState } from 'react';
import { RoleGuard } from '@/components/RoleGuard';
import { Booking, BookingStage, QuoteRequest } from '@/types';
import { advanceBookingStage, LAUNDRY_STAGE_ORDER, listBookings, STAGE_LABELS } from '@/lib/db/bookings';
import { laundryServices } from '@/lib/data/services';
import { formatJmd } from '@/lib/pricing/calculate';
import { providers } from '@/lib/data/providers';
import { useAuth } from '@/lib/auth/demo-auth';
import { listQuoteRequests, submitQuote } from '@/lib/db/quotes';

const PROVIDER_ID = 'prov-shauna'; // matches the demo Booker Pro account (Shauna F., Mandeville)

function ProviderDashboardInner() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [openRequests, setOpenRequests] = useState<QuoteRequest[]>([]);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const provider = providers.find((p) => p.id === PROVIDER_ID)!;

  function refresh() {
    setBookings(listBookings().filter((b) => b.providerId === PROVIDER_ID));
    setOpenRequests(listQuoteRequests().filter((r) => r.status === 'open' || r.status === 'quoted'));
  }

  useEffect(() => {
    refresh();
  }, []);

  function advance(bookingId: string, current: BookingStage) {
    const idx = LAUNDRY_STAGE_ORDER.indexOf(current);
    const next = LAUNDRY_STAGE_ORDER[Math.min(LAUNDRY_STAGE_ORDER.length - 1, idx + 1)];
    advanceBookingStage(bookingId, next, 'provider');
    refresh();
  }

  function quoteJob(requestId: string) {
    const amount = Number(amounts[requestId]);
    if (!amount || amount <= 0) return;
    submitQuote({ requestId, providerId: PROVIDER_ID, amountJmd: amount, note: 'Available this week.', etaHours: 24 });
    setAmounts((a) => ({ ...a, [requestId]: '' }));
    refresh();
  }

  const completed = bookings.filter((b) => b.stage === 'completed');
  const earnings = completed.reduce((sum, b) => sum + b.price.subtotalJmd + b.price.addonsJmd, 0);
  const commission = Math.round(earnings * 0.2);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-booker-navy">Jobs</h1>
      <p className="text-sm text-booker-grey">Signed in as {provider.displayName} · Booker Pro · {provider.parish}</p>

      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <Stat label="Rating" value={`⭐ ${provider.rating.toFixed(1)}`} />
        <Stat label="Completed jobs" value={String(completed.length)} />
        <Stat label="Est. earnings after 20% commission" value={formatJmd(earnings - commission)} />
      </div>

      <h2 className="font-display text-lg font-semibold text-booker-navy mt-10">Opportunities — submit a quote</h2>
      <p className="text-xs text-booker-grey">
        Open jobs any eligible Booker Pro can price competitively. Lowest price shows first to the customer, but
        they choose who to accept.
      </p>
      <div className="mt-4 space-y-3">
        {openRequests.length === 0 && (
          <div className="card p-6 text-center text-booker-grey text-sm">No open quote requests right now.</div>
        )}
        {openRequests.map((r) => (
          <div key={r.id} className="card p-4">
            <div className="font-semibold text-booker-navy">{r.title}</div>
            <div className="text-xs text-booker-grey mt-0.5">{r.community}, {r.parish} · {r.urgency.replace('_', ' ')}</div>
            <p className="text-sm text-booker-charcoal mt-2">{r.description}</p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-sm text-booker-grey">J$</span>
              <input
                type="number"
                value={amounts[r.id] ?? ''}
                onChange={(e) => setAmounts((a) => ({ ...a, [r.id]: e.target.value }))}
                placeholder="Your price"
                className="w-32 rounded-lg border border-booker-softblue px-3 py-1.5 text-sm focus-ring"
              />
              <button onClick={() => quoteJob(r.id)} className="btn-primary text-sm py-1.5">Submit quote</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-lg font-semibold text-booker-navy mt-10">Assigned jobs</h2>
      <div className="mt-4 space-y-3">
        {bookings.length === 0 && (
          <div className="card p-8 text-center text-booker-grey">
            No jobs assigned yet on this device. Book a laundry service as a customer to see matching in action.
          </div>
        )}
        {bookings.map((b) => {
          const service = laundryServices.find((s) => s.id === b.serviceId);
          const isDone = b.stage === 'completed';
          return (
            <div key={b.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-booker-navy">{service?.name}</div>
                  <div className="text-xs text-booker-grey mt-0.5">
                    {b.bookingNumber} · {new Date(b.scheduledFor).toLocaleString('en-JM')}
                  </div>
                </div>
                <span className="text-sm font-semibold text-booker-blue">{formatJmd(b.price.subtotalJmd + b.price.addonsJmd)}</span>
              </div>
              <div className="text-xs text-booker-grey mt-2">Status: {STAGE_LABELS[b.stage]}</div>
              {!isDone && (
                <button onClick={() => advance(b.id, b.stage)} className="btn-primary text-sm py-2 mt-3">
                  Mark as: {STAGE_LABELS[LAUNDRY_STAGE_ORDER[Math.min(LAUNDRY_STAGE_ORDER.length - 1, LAUNDRY_STAGE_ORDER.indexOf(b.stage) + 1)]]}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-booker-grey">{label}</div>
      <div className="text-xl font-semibold text-booker-navy mt-1">{value}</div>
    </div>
  );
}

export default function ProviderDashboardPage() {
  return (
    <RoleGuard role="provider">
      <ProviderDashboardInner />
    </RoleGuard>
  );
}
