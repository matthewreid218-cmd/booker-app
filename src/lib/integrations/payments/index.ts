import { PriceBreakdown } from '@/types';

// PAYMENTS
// ----------------------------------------------------------------------
// Real card processing requires a payment gateway account. Stripe works
// well in Jamaica via a registered business entity, or a local processor
// (e.g. Fygaro, PayWize) can be substituted behind this same interface.
// Set STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET (or your chosen
// processor's equivalents) in your environment - see .env.example.
//
// Webhook verification, refunds, partial refunds and payout batching all
// belong in src/app/api/payments/webhook/route.ts on the server. Never
// call a payment provider's secret-keyed API from client code.
//
// Until a gateway is connected, every "payment" in this app is clearly
// labelled Demo payment mode and no funds move. Card numbers are never
// collected or stored by this codebase in either mode.
// ----------------------------------------------------------------------

export function isPaymentGatewayConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export type PaymentMethod = 'card' | 'bank_transfer' | 'cash' | 'wallet' | 'corporate_invoice';

export interface PaymentResult {
  status: 'demo_success' | 'paid' | 'failed';
  reference: string;
}

export async function processPayment(method: PaymentMethod, price: PriceBreakdown): Promise<PaymentResult> {
  if (!isPaymentGatewayConfigured() || method !== 'card') {
    // Demo mode: no gateway configured, or a method (cash, bank transfer,
    // wallet, corporate invoice) that is confirmed operationally rather
    // than charged online.
    return { status: 'demo_success', reference: `DEMO-${Date.now()}` };
  }
  // Real implementation once STRIPE_SECRET_KEY is set: create a payment
  // intent server-side, confirm it, and return { status: 'paid', reference: intent.id }.
  return { status: 'demo_success', reference: `DEMO-${Date.now()}` };
}
