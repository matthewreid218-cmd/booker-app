'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { QuoteRequest, Quote } from '@/types';
import { getQuoteRequest, listQuotesForRequest, acceptQuote } from '@/lib/db/quotes';
import { formatJmd } from '@/lib/pricing/calculate';
import { providers } from '@/lib/data/providers';

export default function QuoteRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<QuoteRequest | undefined>(undefined);
  const [quotes, setQuotes] = useState<Quote[]>([]);

  function refresh() {
    setRequest(getQuoteRequest(id));
    setQuotes(listQuotesForRequest(id));
  }

  useEffect(() => {
    refresh();
  }, [id]);

  if (!request) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-booker-grey">Loading quote request...</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-wide text-booker-grey">Quote request</p>
      <h1 className="font-display text-2xl font-semibold text-booker-navy mt-1">{request.title}</h1>
      <p className="text-sm text-booker-grey mt-1">{request.description}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <span className="badge-coming-soon capitalize">{request.urgency.replace('_', ' ')}</span>
        <span className="badge-coming-soon">{request.community}, {request.parish}</span>
        <span className="badge-coming-soon capitalize">{request.status}</span>
      </div>

      <h2 className="font-display text-lg font-semibold text-booker-navy mt-8">
        Competitive quotes {quotes.length > 0 && `(${quotes.length})`}
      </h2>
      <p className="text-xs text-booker-grey">Sorted lowest price first — but the choice is yours, not automatic.</p>

      <div className="mt-4 space-y-3">
        {quotes.length === 0 && (
          <div className="card p-6 text-center text-booker-grey text-sm">
            No quotes yet. Eligible Booker Pros in {request.parish} have been notified.
          </div>
        )}
        {quotes.map((q) => {
          const provider = providers.find((p) => p.id === q.providerId);
          const isAccepted = request.acceptedQuoteId === q.id;
          return (
            <div key={q.id} className={'card p-4 ' + (isAccepted ? 'ring-2 ring-booker-green' : '')}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-booker-navy">{provider?.displayName ?? 'Booker Pro'}</div>
                  <div className="text-xs text-booker-grey">⭐ {provider?.rating.toFixed(1)} · ETA {q.etaHours}h</div>
                </div>
                <span className="text-lg font-bold text-booker-blue">{formatJmd(q.amountJmd)}</span>
              </div>
              {q.note && <p className="text-sm text-booker-charcoal mt-2">{q.note}</p>}
              {isAccepted ? (
                <span className="badge-available mt-3 inline-block">Accepted</span>
              ) : (
                request.status !== 'accepted' && (
                  <button
                    onClick={() => {
                      acceptQuote(request.id, q.id);
                      refresh();
                    }}
                    className="btn-primary text-sm py-2 mt-3"
                  >
                    Accept this quote
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>

      {request.status === 'accepted' && (
        <div className="card p-4 mt-6 bg-booker-softgreen">
          <p className="text-sm text-booker-navy font-medium">
            Quote accepted. Your Booker Pro will confirm a time and this job moves into standard tracking, just
            like a normal booking.
          </p>
          <Link href="/dashboard/customer" className="btn-ghost mt-2 inline-flex text-sm">Go to my bookings</Link>
        </div>
      )}
    </div>
  );
}
