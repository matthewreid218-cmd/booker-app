// NOTIFICATIONS
// ----------------------------------------------------------------------
// WhatsApp: wa.me deep links require no API credentials and work today.
// This is a genuine, functioning bridge to the real Booker WhatsApp
// number, exactly as specified: an optional operational channel, not
// the database of record.
//
// Email: mailto: links work today with no setup. Real transactional
// email (booking confirmations, receipts) requires a provider (Resend,
// Postmark, SendGrid) and an EMAIL_API_KEY (see .env.example). Until
// that key is present, sendEmail() logs to the console and returns a
// "demo" status so nothing is silently pretended to have sent.
//
// Push notifications: require a service worker (already scaffolded in
// public/sw.js) plus a push provider (Firebase Cloud Messaging or the Web
// Push protocol with VAPID keys). See NEXT_PUBLIC_VAPID_PUBLIC_KEY and
// VAPID_PRIVATE_KEY in .env.example.
// ----------------------------------------------------------------------

export const BOOKER_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_BOOKER_WHATSAPP_NUMBER ?? '18763396481';
export const BOOKER_WHATSAPP_DISPLAY = '(876) 339-6481';
export const BOOKER_EMAIL = process.env.NEXT_PUBLIC_BOOKER_EMAIL ?? 'bookerplatformjamaica@gmail.com';

export function buildWhatsAppLink(message: string, toNumber: string = BOOKER_WHATSAPP_NUMBER): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${toNumber}?text=${encoded}`;
}

export const WHATSAPP_MESSAGES = {
  general: 'Hello Booker, I would like help booking a service.',
  laundry: 'Hello Booker, I would like to book a laundry pickup.',
  agentApplication: 'Hello Booker, I am interested in becoming a Booker Pro.',
  student: 'Hello Booker, I am a student in Mandeville and would like information about student laundry service.',
  bookingSupport: (bookingNumber: string) => `Hello Booker, I need help with booking #${bookingNumber}.`,
};

export function buildMailtoLink(subject: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return `mailto:${BOOKER_EMAIL}${query ? `?${query}` : ''}`;
}

export async function sendEmail(to: string, subject: string, body: string): Promise<{ status: 'sent' | 'demo' }> {
  const apiKey = process.env.EMAIL_API_KEY;
  if (!apiKey) {
    // eslint-disable-next-line no-console
    console.log('[demo email]', { to, subject, body });
    return { status: 'demo' };
  }
  // Real implementation once EMAIL_API_KEY is set: call your provider's
  // send API here (e.g. Resend's /emails endpoint) and return { status: 'sent' }.
  return { status: 'demo' };
}
