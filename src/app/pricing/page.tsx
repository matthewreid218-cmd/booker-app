import Link from 'next/link';
import { laundryServices } from '@/lib/data/services';
import { formatJmd } from '@/lib/pricing/calculate';

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">Booker Laundry pricing</h1>
      <p className="text-booker-grey mt-2">
        Straightforward pricing, shown before you book. GCT and a processing fee are added at checkout.
      </p>
      <div className="mt-8 divide-y divide-booker-softblue card">
        {laundryServices.map((s) => (
          <div key={s.id} className="p-5 flex items-center justify-between">
            <div>
              <div className="font-semibold text-booker-navy">{s.name}</div>
              <div className="text-sm text-booker-grey">{s.description}</div>
            </div>
            <div className="text-right shrink-0 ml-4">
              <div className="font-semibold text-booker-blue">
                {s.basePriceJmd !== null ? formatJmd(s.basePriceJmd) : 'Per item'}
              </div>
              {s.requiresQuote && <div className="text-xs text-booker-grey">starting</div>}
            </div>
          </div>
        ))}
      </div>
      <Link href="/book" className="btn-primary mt-8 inline-flex">Book now</Link>
    </div>
  );
}
