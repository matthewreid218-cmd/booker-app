'use client';

import { useEffect, useState } from 'react';
import { RoleGuard } from '@/components/RoleGuard';
import { Booking } from '@/types';
import { assignProvider, listBookings, STAGE_LABELS } from '@/lib/db/bookings';
import { laundryServices } from '@/lib/data/services';
import { formatJmd } from '@/lib/pricing/calculate';
import { providers } from '@/lib/data/providers';
import { rankProviders } from '@/lib/matching/score';

function AdminDashboardInner() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  function refresh() {
    setBookings(listBookings());
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-booker-navy">Operations</h1>

      <div className="grid sm:grid-cols-4 gap-4 mt-6">
        <Stat label="Total bookings" value={String(bookings.length)} />
        <Stat label="Awaiting assignment" value={String(bookings.filter((b) => b.stage === 'searching_for_booker').length)} />
        <Stat label="In progress" value={String(bookings.filter((b) => !['completed', 'cancelled', 'searching_for_booker'].includes(b.stage)).length)} />
        <Stat label="Completed" value={String(bookings.filter((b) => b.stage === 'completed').length)} />
      </div>

      <h2 className="font-display text-xl font-semibold text-booker-navy mt-10">Bookings &amp; matching</h2>
      <div className="mt-4 space-y-3">
        {bookings.length === 0 && <div className="card p-6 text-booker-grey text-center">No bookings yet.</div>}
        {bookings.map((b) => {
          const service = laundryServices.find((s) => s.id === b.serviceId);
          const assignedProvider = providers.find((p) => p.id === b.providerId);
          const ranked = rankProviders(providers, b.serviceId);
          const isOpen = expanded === b.id;
          return (
            <div key={b.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-booker-navy">{b.bookingNumber} · {service?.name}</div>
                  <div className="text-xs text-booker-grey mt-0.5">
                    {STAGE_LABELS[b.stage]} · {assignedProvider ? assignedProvider.displayName : 'Unassigned'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-booker-blue">{formatJmd(b.price.totalJmd)}</span>
                  <button onClick={() => setExpanded(isOpen ? null : b.id)} className="btn-ghost text-sm py-1.5">
                    {isOpen ? 'Hide scoring' : 'View scoring'}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-4 border-t border-booker-softblue pt-4 space-y-3">
                  <p className="text-xs text-booker-grey">
                    Transparent, rule based score — not a trained AI model. Every factor and weight is shown below.
                  </p>
                  {ranked.map((r) => (
                    <div key={r.providerId} className="rounded-lg border border-booker-softblue p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-booker-navy">{r.providerName}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-booker-blue">{r.score}/100</span>
                          <button
                            onClick={() => {
                              assignProvider(b.id, r.providerId);
                              refresh();
                            }}
                            className="btn-ghost text-xs py-1"
                          >
                            Assign
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1">
                        {r.factors.map((f) => (
                          <div key={f.label} className="text-xs text-booker-grey flex justify-between">
                            <span>{f.label}</span>
                            <span>{f.contribution.toFixed(1)} / {f.weight}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="font-display text-xl font-semibold text-booker-navy mt-10">Booker Pro verification queue</h2>
      <div className="mt-4 space-y-3">
        {providers.map((p) => (
          <div key={p.id} className="card p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold text-booker-navy">{p.displayName}</div>
              <div className="text-xs text-booker-grey">{p.parish}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <VerificationPill label="Identity" state={p.verification.identity} />
              <VerificationPill label="Address" state={p.verification.proofOfAddress} />
              <VerificationPill label="References" state={p.verification.references} />
              <VerificationPill label="Background" state={p.verification.backgroundCheck} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerificationPill({ label, state }: { label: string; state: string }) {
  const good = state === 'verified' || state === 'passed';
  return (
    <span className={'px-2 py-1 rounded-full font-medium ' + (good ? 'bg-booker-softblue text-booker-blue' : 'bg-amber-100 text-amber-800')}>
      {label}: {state}
    </span>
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

export default function AdminDashboardPage() {
  return (
    <RoleGuard role="admin">
      <AdminDashboardInner />
    </RoleGuard>
  );
}
