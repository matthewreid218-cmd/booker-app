'use client';

import { useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { laundryServices, getServiceBySlug } from '@/lib/data/services';
import { providers } from '@/lib/data/providers';
import { calculateBookingPrice, formatJmd } from '@/lib/pricing/calculate';
import { createBooking, listBookings } from '@/lib/db/bookings';
import { rankProviders } from '@/lib/matching/score';
import { StepIndicator } from './StepIndicator';
import { useAuth } from '@/lib/auth/demo-auth';
import { processPayment } from '@/lib/integrations/payments';
import { Booking } from '@/types';
import Link from 'next/link';
import { PARISHES, useParish } from '@/lib/parish/context';
import { getZoneByName } from '@/lib/data/zones';

function nextSlots(parish: string) {
  const slots: { date: string; label: string }[] = [];
  const now = new Date();
  for (let d = 1; d <= 4; d++) {
    const date = new Date(now);
    date.setDate(date.getDate() + d);
    ['09:00', '14:00'].forEach((time) => {
      slots.push({
        date: `${date.toISOString().slice(0, 10)}T${time}:00`,
        label: `${date.toLocaleDateString('en-JM', { weekday: 'short', month: 'short', day: 'numeric' })} · ${time}`,
      });
    });
  }
  return slots;
}

export function BookingWizard() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, signIn } = useAuth();
  const { parish: sharedParish, setParish: setSharedParish } = useParish();

  const [step, setStep] = useState(1);
  const [serviceSlug, setServiceSlug] = useState(params.get('service') ?? 'standard-load');
  const [additionalLoads, setAdditionalLoads] = useState(0);
  const [pressingShirts, setPressingShirts] = useState(0);
  const [pressingPants, setPressingPants] = useState(0);
  const [pressingUniforms, setPressingUniforms] = useState(0);
  const [pressingLabCoats, setPressingLabCoats] = useState(0);
  const [bulkyItems, setBulkyItems] = useState(0);
  const [babyAndSensitive, setBabyAndSensitive] = useState(false);
  const [babyOptions, setBabyOptions] = useState({
    washing: true,
    drying: true,
    ironing: false,
    handling: false,
    fragranceFree: false,
    dyeFree: false,
    hypoallergenic: false,
    separateWash: false,
    customerSuppliedDetergent: false,
    extraRinse: false,
    specialInstructions: '',
  });
  const [expressService, setExpressService] = useState(false);

  const [parish, setParish] = useState<(typeof PARISHES)[number]>(sharedParish);
  const [line1, setLine1] = useState('');
  const [community, setCommunity] = useState('');
  const [accessNotes, setAccessNotes] = useState('');

  const [slot, setSlot] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'bank_transfer' | 'wallet'>('cash');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const service = getServiceBySlug(serviceSlug) ?? laundryServices[0];

  const price = useMemo(
    () =>
      calculateBookingPrice({
        serviceBasePriceJmd: service.basePriceJmd ?? 0,
        additionalLoads,
        pressingShirts,
        pressingPants,
        pressingUniforms,
        pressingLabCoats,
        bulkyItems,
        babyWashing: babyAndSensitive && babyOptions.washing,
        babyDrying: babyAndSensitive && babyOptions.drying,
        babyIroning: babyAndSensitive && babyOptions.ironing,
        babyHandling: babyAndSensitive && babyOptions.handling,
        expressService,
      }),
    [service, additionalLoads, pressingShirts, pressingPants, pressingUniforms, pressingLabCoats, bulkyItems, babyAndSensitive, babyOptions, expressService]
  );

  const matches = useMemo(() => rankProviders(providers, service.id, parish), [service.id, parish]);
  const slots = useMemo(() => nextSlots(parish), [parish]);

  function goNext() {
    setStep((s) => Math.min(6, s + 1));
  }
  function goBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  async function confirmBooking() {
    if (!slot) return;
    setSubmitting(true);

    // Ensure there is a signed-in demo customer so the booking has an owner.
    if (!user) signIn('customer');

    // Prevent an obvious double-booking in demo mode: same provider pool + same slot.
    const existing = listBookings().filter((b) => b.scheduledFor === slot && b.stage !== 'cancelled');
    if (existing.length >= matches.length && matches.length > 0) {
      alert('That time just filled up in this area. Please choose another slot.');
      setSubmitting(false);
      setStep(4);
      return;
    }

    const paymentResult = await processPayment(paymentMethod, price);

    const booking = createBooking({
      customerId: user?.id ?? 'user-customer-demo',
      serviceId: service.id,
      addressId: 'demo-address',
      scheduledFor: slot,
      expressService,
      babyAndSensitive,
      babyAndSensitiveOptions: babyAndSensitive ? babyOptions : undefined,
      pressingShirts,
      pressingPants,
      pressingUniforms,
      pressingLabCoats,
      bulkyItems,
      loads: 1 + additionalLoads,
      answers: [
        { question: 'Pickup address', answer: `${line1}, ${community}, ${parish}` },
        { question: 'Access notes', answer: accessNotes || 'None provided' },
      ],
      photos: [],
      price,
      paymentMethod,
      paymentStatus: paymentResult.status === 'demo_success' ? 'paid' : 'pending',
    });

    // Auto-assign the top-ranked provider in demo mode, mirroring what the
    // real-time matching system would do once a provider accepts.
    if (matches[0]) {
      const { assignProvider } = await import('@/lib/db/bookings');
      assignProvider(booking.id, matches[0].providerId);
    }

    setConfirmedBooking(booking);
    setSubmitting(false);
    setStep(6);
  }

  if (step === 6 && confirmedBooking) {
    return (
      <ConfirmationScreen booking={confirmedBooking} serviceName={service.name} />
    );
  }

  return (
    <div>
      <StepIndicator current={step} />

      {step === 1 && (
        <section className="card p-6">
          <h1 className="font-display text-2xl font-semibold text-booker-navy">Choose a laundry service</h1>
          <div className="mt-5 grid sm:grid-cols-2 gap-3">
            {laundryServices
              .filter((s) => s.slug !== 'express-service')
              .map((s) => (
                <button
                  key={s.id}
                  onClick={() => setServiceSlug(s.slug)}
                  className={
                    'text-left rounded-xl border-2 p-4 transition-colors focus-ring ' +
                    (serviceSlug === s.slug ? 'border-booker-blue bg-booker-softblue/40' : 'border-booker-softblue hover:border-booker-blue/50')
                  }
                >
                  <div className="font-semibold text-booker-navy">{s.name}</div>
                  <div className="text-xs text-booker-grey mt-1">{s.description}</div>
                  <div className="text-sm font-semibold text-booker-blue mt-2">
                    {s.basePriceJmd !== null ? formatJmd(s.basePriceJmd) : 'Priced per item'}
                  </div>
                </button>
              ))}
          </div>
          <button onClick={goNext} className="btn-primary mt-6">Continue</button>
        </section>
      )}

      {step === 2 && (
        <section className="card p-6 space-y-6">
          <h1 className="font-display text-2xl font-semibold text-booker-navy">Service details</h1>

          {service.slug === 'two-load-bundle' && (
            <NumberField label="Additional loads (J$5,500 each)" value={additionalLoads} onChange={setAdditionalLoads} />
          )}

          <div>
            <div className="font-semibold text-sm text-booker-navy mb-2">Pressing (optional)</div>
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Shirts (J$400 each)" value={pressingShirts} onChange={setPressingShirts} />
              <NumberField label="Pants / suit pieces (J$500 each)" value={pressingPants} onChange={setPressingPants} />
              <NumberField label="Uniforms (J$450 each)" value={pressingUniforms} onChange={setPressingUniforms} />
              <NumberField label="Lab coats (J$500 each)" value={pressingLabCoats} onChange={setPressingLabCoats} />
            </div>
          </div>

          <NumberField label="Bulky items (starting J$3,500 each, final price may vary)" value={bulkyItems} onChange={setBulkyItems} />

          <label className="flex items-center gap-2 text-sm font-medium text-booker-navy">
            <input type="checkbox" checked={expressService} onChange={(e) => setExpressService(e.target.checked)} className="w-4 h-4" />
            Express service (same day where available, +30%)
          </label>

          <div className="border-t border-booker-softblue pt-4">
            <label className="flex items-center gap-2 text-sm font-medium text-booker-navy">
              <input type="checkbox" checked={babyAndSensitive} onChange={(e) => setBabyAndSensitive(e.target.checked)} className="w-4 h-4" />
              Baby &amp; Sensitive Care
            </label>
            {babyAndSensitive && (
              <div className="mt-3 space-y-3 pl-6">
                <div>
                  <div className="text-xs font-semibold text-booker-navy mb-1.5">Choose the steps you need</div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(
                      [
                        ['washing', 'Washing', 2200],
                        ['drying', 'Drying', 1800],
                        ['ironing', 'Ironing', 1500],
                        ['handling', 'Special handling', 1000],
                      ] as const
                    ).map(([key, label, priceJmd]) => (
                      <label key={key} className="flex items-center justify-between gap-2 text-sm text-booker-charcoal rounded-lg border border-booker-softblue px-3 py-2">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={babyOptions[key]}
                            onChange={(e) => setBabyOptions((o) => ({ ...o, [key]: e.target.checked }))}
                            className="w-4 h-4"
                          />
                          {label}
                        </span>
                        <span className="text-xs text-booker-grey">{formatJmd(priceJmd)}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {(
                    [
                      ['fragranceFree', 'Fragrance free'],
                      ['dyeFree', 'Dye free'],
                      ['hypoallergenic', 'Hypoallergenic product requested'],
                      ['separateWash', 'Separate washing requested'],
                      ['customerSuppliedDetergent', 'I will supply detergent'],
                      ['extraRinse', 'Extra rinse'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 text-sm text-booker-charcoal">
                      <input
                        type="checkbox"
                        checked={babyOptions[key]}
                        onChange={(e) => setBabyOptions((o) => ({ ...o, [key]: e.target.checked }))}
                        className="w-4 h-4"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <textarea
                  placeholder="Known sensitivities or special instructions"
                  value={babyOptions.specialInstructions}
                  onChange={(e) => setBabyOptions((o) => ({ ...o, specialInstructions: e.target.value }))}
                  className="w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring"
                  rows={2}
                />
                <p className="text-xs text-booker-grey">
                  Product preferences will be shared with your assigned Booker Pro. Booker does not make medical
                  guarantees. Customers with known sensitivities may supply their preferred detergent.
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={goBack} className="btn-ghost">Back</button>
            <button onClick={goNext} className="btn-primary">Continue</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="card p-6 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-booker-navy">Pickup location</h1>
          <div>
            <label className="text-sm font-medium text-booker-navy">Service area</label>
            <select
              value={parish}
              onChange={(e) => {
                const next = e.target.value as (typeof PARISHES)[number];
                setParish(next);
                setSharedParish(next);
                setCommunity('');
              }}
              className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring"
            >
              {PARISHES.filter((p) => p !== 'St. Catherine').map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-booker-navy">Street address</label>
            <input value={line1} onChange={(e) => setLine1(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" placeholder="12 Orange Street" />
          </div>
          <div>
            <label className="text-sm font-medium text-booker-navy">Community</label>
            <select
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring"
            >
              <option value="">Select a community</option>
              {getZoneByName(parish)?.communities.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-booker-navy">Gate or access notes (optional)</label>
            <input value={accessNotes} onChange={(e) => setAccessNotes(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" placeholder="Apartment 3B, buzzer code 1234" />
          </div>
          <p className="text-xs text-booker-grey">
            {isMapsNote()}
          </p>
          <div className="flex gap-3">
            <button onClick={goBack} className="btn-ghost">Back</button>
            <button onClick={goNext} disabled={!line1 || !community} className="btn-primary disabled:opacity-50">Continue</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="card p-6 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-booker-navy">Pick a time</h1>
          <p className="text-sm text-booker-grey">
            {matches.length > 0
              ? `${matches.length} verified Booker Pro${matches.length > 1 ? 's' : ''} available in ${parish}.`
              : `No verified Booker Pros currently serve ${parish} for this service — try another service area or join the waitlist.`}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {slots.map((s) => (
              <button
                key={s.date}
                onClick={() => setSlot(s.date)}
                className={
                  'rounded-lg border-2 px-3 py-2 text-sm text-left focus-ring ' +
                  (slot === s.date ? 'border-booker-blue bg-booker-softblue/40' : 'border-booker-softblue hover:border-booker-blue/50')
                }
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={goBack} className="btn-ghost">Back</button>
            <button onClick={goNext} disabled={!slot || matches.length === 0} className="btn-primary disabled:opacity-50">Continue</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="card p-6 space-y-5">
          <h1 className="font-display text-2xl font-semibold text-booker-navy">Review &amp; pay</h1>

          <div className="text-sm space-y-1.5">
            <Row label="Service subtotal" value={formatJmd(price.subtotalJmd)} />
            <Row label="Add-ons (pressing, bulky, sensitive care)" value={formatJmd(price.addonsJmd)} />
            {price.expressFeeJmd > 0 && <Row label="Express fee (+30%)" value={formatJmd(price.expressFeeJmd)} />}
            <Row label="GCT" value={formatJmd(price.gctJmd)} />
            <Row label="Processing fee" value={formatJmd(price.processingFeeJmd)} />
            <div className="border-t border-booker-softblue pt-2 mt-2">
              <Row label="Total" value={formatJmd(price.totalJmd)} bold />
            </div>
          </div>

          <div>
            <div className="font-semibold text-sm text-booker-navy mb-2">Payment method</div>
            <div className="grid grid-cols-2 gap-2">
              {(['cash', 'card', 'bank_transfer', 'wallet'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={
                    'rounded-lg border-2 px-3 py-2 text-sm capitalize focus-ring ' +
                    (paymentMethod === m ? 'border-booker-blue bg-booker-softblue/40' : 'border-booker-softblue')
                  }
                >
                  {m.replace('_', ' ')}
                </button>
              ))}
            </div>
            <p className="text-xs text-booker-grey mt-2">
              Demo payment mode — no real payment gateway is connected yet, so no funds move. See the README for
              how to connect Stripe or another processor.
            </p>
          </div>

          <p className="text-xs text-booker-grey">
            Free cancellation up to 4 hours before pickup. Cancellations inside 4 hours may incur a fee to cover
            your assigned Booker&apos;s time.
          </p>

          <div className="flex gap-3">
            <button onClick={goBack} className="btn-ghost">Back</button>
            <button onClick={confirmBooking} disabled={submitting} className="btn-primary disabled:opacity-50">
              {submitting ? 'Confirming...' : `Confirm booking · ${formatJmd(price.totalJmd)}`}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function isMapsNote() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    ? 'Address autocomplete and pin drop are live.'
    : 'Address autocomplete and map pin drop will appear here once a Google Maps API key is connected — see the README.';
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={'flex justify-between ' + (bold ? 'font-semibold text-booker-navy text-base' : 'text-booker-grey')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div>
      <label className="text-sm font-medium text-booker-navy">{label}</label>
      <div className="mt-1 flex items-center gap-3">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className="w-8 h-8 rounded-full border border-booker-softblue focus-ring">−</button>
        <span className="w-6 text-center">{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} className="w-8 h-8 rounded-full border border-booker-softblue focus-ring">+</button>
      </div>
    </div>
  );
}

function ConfirmationScreen({ booking, serviceName }: { booking: Booking; serviceName: string }) {
  return (
    <section className="card p-8 text-center">
      <div className="text-4xl mb-2">✅</div>
      <h1 className="font-display text-2xl font-semibold text-booker-navy">Booking confirmed</h1>
      <p className="text-booker-grey mt-1">Booking number <span className="font-semibold text-booker-navy">{booking.bookingNumber}</span></p>
      <p className="text-sm text-booker-grey mt-4">{serviceName} · {new Date(booking.scheduledFor).toLocaleString('en-JM')}</p>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
        <Link href={`/track/${booking.id}`} className="btn-primary">Track this booking</Link>
        <AddToCalendarButton booking={booking} serviceName={serviceName} />
      </div>
      <Link href="/dashboard/customer" className="btn-ghost mt-3 inline-flex">Go to my bookings</Link>
    </section>
  );
}

function AddToCalendarButton({ booking, serviceName }: { booking: Booking; serviceName: string }) {
  return (
    <button
      className="btn-secondary"
      onClick={async () => {
        const { buildBookingIcs, downloadIcsInBrowser } = await import('@/lib/integrations/calendar');
        const ics = buildBookingIcs(booking, serviceName, `${window.location.origin}/help`);
        downloadIcsInBrowser(ics, `booker-${booking.bookingNumber}.ics`);
      }}
    >
      Add to calendar
    </button>
  );
}
