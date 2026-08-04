'use client';

import Link from 'next/link';
import { useState } from 'react';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/integrations/notifications';
import { upsert } from '@/lib/db/local-store';
import { v4 as uuid } from 'uuid';

const INSTITUTIONS = [
  'Northern Caribbean University',
  'Bethlehem Moravian College',
  'Knox Community College',
  'Manchester High / Sixth Form',
  'Other Mandeville-area institution',
];

const FEATURES = [
  'Verified student account option',
  'Campus or residence pickup point',
  'Weekly recurring laundry plan',
  'Semester laundry package',
  'Shared booking for roommates',
  'Group pickup request',
  'Student referral rewards',
  'Exam-week express service',
  'Uniform and lab-coat pressing',
  'Bedding and towel add-ons',
  'Wash-only, wash-and-dry, or full wash-dry-fold',
  'Booking reminders and rebook last order',
];

export default function StudentLaundryPage() {
  const [institution, setInstitution] = useState(INSTITUTIONS[0]);
  const [residence, setResidence] = useState<'on_campus' | 'off_campus'>('on_campus');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function joinList() {
    upsert('student_signups', { id: uuid(), institution, residence, email, createdAt: new Date().toISOString() });
    setSubmitted(true);
  }

  return (
    <div>
      <section className="bg-booker-softgreen">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
          <span className="badge-available">Booker Student Laundry</span>
          <h1 className="font-display text-4xl font-bold text-booker-navy mt-4">Laundry handled between classes.</h1>
          <p className="mt-3 text-booker-charcoal/80 max-w-xl mx-auto">
            Affordable pickup, washing, drying, folding and optional pressing for students in Mandeville.
          </p>
          <div className="mt-6 flex gap-3 justify-center flex-wrap">
            <Link href="/book?service=two-load-bundle" className="btn-primary">Book a pickup</Link>
            <a href={buildWhatsAppLink(WHATSAPP_MESSAGES.student)} target="_blank" rel="noreferrer" className="btn-secondary">
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16">
        <h2 className="font-display text-2xl font-bold text-booker-navy">Built for student life</h2>
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          {FEATURES.map((f) => (
            <div key={f} className="flex items-start gap-2 text-sm text-booker-charcoal">
              <span className="text-booker-green mt-0.5">✓</span>
              {f}
            </div>
          ))}
        </div>
        <p className="text-xs text-booker-grey mt-6">
          Discounts and semester package pricing are enabled by Booker admin per institution and are not applied
          unless active — students always see the real price before booking.
        </p>
      </section>

      <section className="bg-white border-t border-booker-softblue">
        <div className="mx-auto max-w-lg px-4 sm:px-6 py-16">
          <h2 className="font-display text-xl font-bold text-booker-navy">Get on the student list</h2>
          <p className="text-sm text-booker-grey mt-1">We&apos;ll send you your school&apos;s pickup schedule and any active student pricing.</p>

          {submitted ? (
            <p className="mt-6 text-sm font-medium text-booker-green">You&apos;re on the list. Look out for a WhatsApp or email from Booker.</p>
          ) : (
            <div className="mt-6 card p-5 space-y-3">
              <div>
                <label className="text-sm font-medium text-booker-navy">Institution</label>
                <select value={institution} onChange={(e) => setInstitution(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring">
                  {INSTITUTIONS.map((i) => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-booker-navy">Where do you stay?</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setResidence('on_campus')} className={'rounded-lg border-2 px-3 py-2 text-sm focus-ring ' + (residence === 'on_campus' ? 'border-booker-blue bg-booker-softblue' : 'border-booker-softblue')}>On campus</button>
                  <button type="button" onClick={() => setResidence('off_campus')} className={'rounded-lg border-2 px-3 py-2 text-sm focus-ring ' + (residence === 'off_campus' ? 'border-booker-blue bg-booker-softblue' : 'border-booker-softblue')}>Off campus</button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-booker-navy">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" placeholder="you@school.edu.jm" />
              </div>
              <button onClick={joinList} disabled={!email} className="btn-primary w-full disabled:opacity-50">Join the student list</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
