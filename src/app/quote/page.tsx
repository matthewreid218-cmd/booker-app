'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/demo-auth';
import { useParish } from '@/lib/parish/context';
import { getZoneByName } from '@/lib/data/zones';
import { createQuoteRequest } from '@/lib/db/quotes';
import { tradeServices } from '@/lib/data/trades';

const CATEGORY_OPTIONS = [
  { slug: 'home', label: 'Booker Home (electrical, plumbing, AC, handyman)' },
  { slug: 'laundry', label: 'Laundry — bulky or unusual items' },
  { slug: 'yard', label: 'Booker Yard (landscaping, cleanup)' },
  { slug: 'clean', label: 'Booker Clean (deep clean, move in/out)' },
];

export default function QuotePage() {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const { parish } = useParish();

  const [categorySlug, setCategorySlug] = useState('home');
  const [serviceId, setServiceId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<'flexible' | 'this_week' | 'urgent'>('flexible');
  const [community, setCommunity] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);

  const zone = getZoneByName(parish);

  function submit() {
    if (!user) signIn('customer');
    const request = createQuoteRequest({
      customerId: user?.id ?? 'user-customer-demo',
      categorySlug,
      serviceId: serviceId || undefined,
      title,
      description,
      urgency,
      parish,
      community,
      photos: [],
    });
    setSubmitted(request.id);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="text-4xl mb-3">📋</div>
        <h1 className="font-display text-2xl font-semibold text-booker-navy">Quote request sent</h1>
        <p className="text-sm text-booker-grey mt-2">
          Eligible Booker Pros in {parish} can now submit competitive quotes. You&apos;ll see them come in on
          this page — lowest price shows first, but you choose who to accept.
        </p>
        <button onClick={() => router.push(`/quote/${submitted}`)} className="btn-primary mt-6">
          View quotes for this request
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-booker-navy">Request a quote</h1>
      <p className="text-sm text-booker-grey mt-2">
        Describe the job once. Multiple verified Booker Pros can submit competitive pricing — you pick who does
        the work.
      </p>

      <div className="card p-6 mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium text-booker-navy">Category</label>
          <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring">
            {CATEGORY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>

        {categorySlug === 'home' && (
          <div>
            <label className="text-sm font-medium text-booker-navy">Specific service (optional)</label>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring">
              <option value="">Not sure / other</option>
              {tradeServices.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="text-sm font-medium text-booker-navy">Job title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Install ceiling fan and run new outlet" className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" />
        </div>

        <div>
          <label className="text-sm font-medium text-booker-navy">Describe the job</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring" placeholder="What needs to be done? Property type, access details, anything a Booker Pro should know." />
          <p className="text-xs text-booker-grey mt-1">
            Photo and short video upload attach here once Supabase Storage is connected — see the README.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-booker-navy">Urgency</label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {(['flexible', 'this_week', 'urgent'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrgency(u)}
                className={'rounded-lg border-2 px-3 py-2 text-xs capitalize focus-ring ' + (urgency === u ? 'border-booker-blue bg-booker-softblue' : 'border-booker-softblue')}
              >
                {u.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-booker-navy">Community in {parish}</label>
          <select value={community} onChange={(e) => setCommunity(e.target.value)} className="mt-1 w-full rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring">
            <option value="">Select a community</option>
            {zone?.communities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <button onClick={submit} disabled={!title || !description} className="btn-primary w-full disabled:opacity-50">
          Send quote request
        </button>
      </div>
    </div>
  );
}
