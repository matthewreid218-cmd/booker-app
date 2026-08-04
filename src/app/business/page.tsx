'use client';

import { useState } from 'react';
import { buildMailtoLink, buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/integrations/notifications';
import { upsert } from '@/lib/db/local-store';
import { v4 as uuid } from 'uuid';

const OFFERINGS = [
  'Office cleaning', 'Commercial landscaping', 'Building maintenance', 'Property-management support',
  'Recurring service contracts', 'Multiple business locations', 'Team accounts & approval permissions',
  'Monthly invoicing', 'Work-order history', 'Downloadable reports',
];

export default function BusinessPage() {
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [interest, setInterest] = useState('Office cleaning');
  const [submitted, setSubmitted] = useState(false);

  function sendEnquiry() {
    upsert('business_enquiries', {
      id: uuid(),
      companyName,
      contactEmail,
      interest,
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
  }

  return (
    <div>
      <section className="bg-booker-navy text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
          <span className="badge-pilot">Booker Business — Enquiries open</span>
          <h1 className="font-display text-4xl font-bold mt-4">Recurring services, run by one dashboard.</h1>
          <p className="mt-3 text-white/80 max-w-xl mx-auto">
            Coordinate recurring cleaning, landscaping, maintenance and property services across every location
            your business operates.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="font-display text-2xl font-bold text-booker-navy">What&apos;s included</h2>
          <ul className="mt-4 space-y-2 text-sm text-booker-charcoal">
            {OFFERINGS.map((o) => (
              <li key={o} className="flex items-start gap-2">
                <span className="text-booker-blue mt-0.5">•</span>
                {o}
              </li>
            ))}
          </ul>
          <p className="text-xs text-booker-grey mt-4">
            The business portal (team accounts, approval workflows, invoicing) is architected in the schema
            (business_accounts, business_locations, business_members, recurring_bookings) and is ready to be
            built out once your first business accounts are onboarded.
          </p>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-booker-navy">Talk to us about your business</h2>
          {submitted ? (
            <p className="mt-4 text-sm font-medium text-booker-green">
              Thanks — we&apos;ve logged your enquiry and will follow up by email.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm font-medium text-booker-navy">Company name</label>
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" />
              </div>
              <div>
                <label className="text-sm font-medium text-booker-navy">Contact email</label>
                <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" />
              </div>
              <div>
                <label className="text-sm font-medium text-booker-navy">Primary interest</label>
                <select value={interest} onChange={(e) => setInterest(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring">
                  {OFFERINGS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <button onClick={sendEnquiry} disabled={!companyName || !contactEmail} className="btn-primary w-full disabled:opacity-50">
                Send enquiry
              </button>
              <div className="flex gap-3 pt-2 text-sm">
                <a href={buildMailtoLink('Booker Business enquiry')} className="text-booker-blue underline">Email us</a>
                <a href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)} target="_blank" rel="noreferrer" className="text-booker-blue underline">WhatsApp us</a>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
