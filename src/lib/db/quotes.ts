'use client';

import { v4 as uuid } from 'uuid';
import { QuoteRequest, Quote } from '@/types';
import { readCollection, upsert } from './local-store';

const REQUESTS_KEY = 'quote_requests';
const QUOTES_KEY = 'quotes';

export function listQuoteRequests(): QuoteRequest[] {
  return readCollection<QuoteRequest>(REQUESTS_KEY).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getQuoteRequest(id: string): QuoteRequest | undefined {
  return listQuoteRequests().find((r) => r.id === id);
}

export function createQuoteRequest(input: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>): QuoteRequest {
  const request: QuoteRequest = {
    ...input,
    id: uuid(),
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  upsert(REQUESTS_KEY, request);
  return request;
}

export function listQuotesForRequest(requestId: string): Quote[] {
  return readCollection<Quote>(QUOTES_KEY)
    .filter((q) => q.requestId === requestId)
    .sort((a, b) => a.amountJmd - b.amountJmd); // lowest competitive price first
}

export function submitQuote(input: Omit<Quote, 'id' | 'createdAt'>): Quote {
  const quote: Quote = { ...input, id: uuid(), createdAt: new Date().toISOString() };
  upsert(QUOTES_KEY, quote);

  const request = getQuoteRequest(input.requestId);
  if (request && request.status === 'open') {
    upsert(REQUESTS_KEY, { ...request, status: 'quoted' });
  }
  return quote;
}

export function acceptQuote(requestId: string, quoteId: string): QuoteRequest | undefined {
  const request = getQuoteRequest(requestId);
  if (!request) return undefined;
  const updated: QuoteRequest = { ...request, status: 'accepted', acceptedQuoteId: quoteId };
  upsert(REQUESTS_KEY, updated);
  return updated;
}
