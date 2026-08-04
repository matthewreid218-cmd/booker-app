'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Booking } from '@/types';
import { getBooking, LAUNDRY_STAGE_ORDER, STAGE_LABELS } from '@/lib/db/bookings';
import { providers } from '@/lib/data/providers';
import { getServiceBySlug, laundryServices } from '@/lib/data/services';
import { formatJmd } from '@/lib/pricing/calculate';
import { buildWhatsAppLink, WHATSAPP_MESSAGES, buildMailtoLink, BOOKER_EMAIL } from '@/lib/integrations/notifications';
import { isMapsConfigured } from '@/lib/integrations/maps';
import Link from 'next/link';

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | undefined>(undefined);

  useEffect(() => {
    setBooking(getBooking(id));
  }, [id]);

  if (booking === undefined) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-booker-grey">Loading booking...</div>;
  }
  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-booker-grey">We couldn&apos;t find that booking on this device. Demo bookings are stored locally in your browser.</p>
        <Link href="/dashboard/customer" className="btn-ghost mt-3 inline-flex">Back to my bookings</Link>
      </div>
    );
  }

  const service = laundryServices.find((s) => s.id === booking.serviceId);
  const provider = providers.find((p) => p.id === booking.providerId);
  const currentIndex = LAUNDRY_STAGE_ORDER.indexOf(booking.stage);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-booker-blue">Booker Track</p>
      <p className="text-xs uppercase tracking-wide text-booker-grey mt-1">Booking {booking.bookingNumber}</p>
      <h1 className="font-display text-2xl font-semibold text-booker-navy mt-1">{service?.name}</h1>
      <p className="text-sm text-booker-grey mt-1">{new Date(booking.scheduledFor).toLocaleString('en-JM')}</p>

      {provider && (
        <div className="card p-4 mt-6 flex items-center justify-between">
          <div>
            <div className="font-semibold text-booker-navy">{provider.displayName} <span className="text-xs font-normal text-booker-grey">· Booker Pro</span></div>
            <div className="text-xs text-booker-grey">⭐ {provider.rating.toFixed(1)} · {provider.parish}</div>
          </div>
          <a
            href={buildWhatsAppLink(WHATSAPP_MESSAGES.bookingSupport(booking.bookingNumber))}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-sm py-2"
          >
            Message
          </a>
        </div>
      )}

      <div className="card p-4 mt-4">
        {isMapsConfigured() ? (
          <div className="h-48 rounded-lg bg-booker-softblue flex items-center justify-center text-sm text-booker-grey">
            Live map goes here
          </div>
        ) : (
          <div className="h-32 rounded-lg bg-booker-softblue flex items-center justify-center text-sm text-booker-grey text-center px-4">
            Map demonstration mode — connect a Google Maps API key for live Booker Pro location.
            <br />
            <span className="badge-demo mt-2 inline-block">Demo</span>
          </div>
        )}
      </div>

      <ol className="mt-6 space-y-3">
        {LAUNDRY_STAGE_ORDER.map((stage, i) => {
          const done = i <= currentIndex;
          const isCompleted = stage === 'completed' && done;
          return (
            <li key={stage} className="flex items-center gap-3">
              <span className={'w-3 h-3 rounded-full ' + (isCompleted ? 'bg-booker-green' : done ? 'bg-booker-blue' : 'bg-booker-softblue')} />
              <span className={done ? 'text-booker-navy font-medium text-sm' : 'text-booker-grey text-sm'}>
                {STAGE_LABELS[stage]}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="text-sm text-booker-grey">Total paid: {formatJmd(booking.price.totalJmd)}</span>
        <a href={buildMailtoLink(`Booking ${booking.bookingNumber}`)} className="text-xs text-booker-blue underline">
          Email support
        </a>
      </div>
    </div>
  );
}
