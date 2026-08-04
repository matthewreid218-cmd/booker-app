import { buildWhatsAppLink } from '@/lib/integrations/notifications';

const FAQ = [
  { q: 'Where is my booking?', a: 'Open My Bookings from your account, then tap Track on any active booking to see live status.' },
  { q: 'How do I reschedule?', a: 'From your booking\u2019s tracking page, contact your Booker or support before the cancellation window closes.' },
  { q: 'What payment methods are available?', a: 'Cash, card, bank transfer and wallet credit, depending on what\u2019s enabled for your area.' },
  { q: 'How do I add pressing to an existing load?', a: 'Message your assigned Booker from the tracking screen to request approval for additional items.' },
];

export default function HelpPage() {
  const waLink = buildWhatsAppLink('Hi Booker! I need help.');
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">Help centre</h1>
      <div className="mt-8 space-y-4">
        {FAQ.map((item) => (
          <details key={item.q} className="card p-4">
            <summary className="font-medium text-booker-navy cursor-pointer focus-ring rounded">{item.q}</summary>
            <p className="text-sm text-booker-grey mt-2">{item.a}</p>
          </details>
        ))}
      </div>
      <a href={waLink} target="_blank" rel="noreferrer" className="btn-primary mt-8 inline-flex">
        Message us on WhatsApp
      </a>
    </div>
  );
}
