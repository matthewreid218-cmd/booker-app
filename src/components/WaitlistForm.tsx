'use client';

import { useState } from 'react';
import { upsert } from '@/lib/db/local-store';
import { v4 as uuid } from 'uuid';
import { ZONES } from '@/lib/data/zones';

export function WaitlistForm({ categoryId, categoryName }: { categoryId: string; categoryName: string }) {
  const [email, setEmail] = useState('');
  const [parish, setParish] = useState('Mandeville');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <p className="mt-4 text-sm font-medium text-booker-blue">
        You&apos;re on the list for {categoryName} in {parish}. We&apos;ll reach out by email when it launches.
      </p>
    );
  }

  return (
    <form
      className="mt-4 flex flex-col sm:flex-row gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        upsert('waitlist', { id: uuid(), categoryId, categoryName, email, parish, createdAt: new Date().toISOString() });
        setSubmitted(true);
      }}
    >
      <select
        value={parish}
        onChange={(e) => setParish(e.target.value)}
        className="rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring"
      >
        {ZONES.map((z) => <option key={z.id}>{z.name}</option>)}
      </select>
      <input
        required
        type="email"
        placeholder="you@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="flex-1 rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring"
      />
      <button type="submit" className="btn-primary text-sm py-2.5">Join waitlist</button>
    </form>
  );
}
