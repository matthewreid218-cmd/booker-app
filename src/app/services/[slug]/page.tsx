import Link from 'next/link';
import { notFound } from 'next/navigation';
import { categories } from '@/lib/data/categories';
import { laundryServices } from '@/lib/data/services';
import { tradeServices } from '@/lib/data/trades';
import { CategoryBadge } from '@/components/CategoryBadge';
import { formatJmd } from '@/lib/pricing/calculate';
import { WaitlistForm } from '@/components/WaitlistForm';

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) notFound();

  const isLaundry = category.slug === 'laundry';
  const isHome = category.slug === 'home';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">{category.name}</h1>
        <CategoryBadge status={category.status} />
      </div>
      <p className="mt-2 text-booker-grey max-w-xl">{category.tagline}</p>

      {isLaundry && (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {laundryServices
            .filter((s) => s.pricingModel !== 'fixed' || s.basePriceJmd !== 0)
            .map((service) => (
              <div key={service.id} className="card p-6 flex flex-col">
                <h3 className="font-display text-lg font-semibold text-booker-navy">{service.name}</h3>
                <p className="text-sm text-booker-grey mt-1 flex-1">{service.description}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  {service.basePriceJmd !== null ? (
                    <>
                      <span className="text-xl font-semibold text-booker-blue">
                        {formatJmd(service.basePriceJmd)}
                      </span>
                      {service.requiresQuote && <span className="text-xs text-booker-grey">starting</span>}
                    </>
                  ) : (
                    <span className="text-sm text-booker-grey">Priced per item</span>
                  )}
                </div>
                <div className="mt-2 text-xs text-booker-grey">
                  {service.instantBooking ? 'Instant booking' : 'Quote required before scheduling'}
                </div>
                <Link href={`/book?service=${service.slug}`} className="btn-primary mt-4 text-sm py-2.5">
                  Book this
                </Link>
              </div>
            ))}
        </div>
      )}

      {isHome && (
        <>
          <div className="mt-6 card p-4 bg-booker-softblue text-sm text-booker-navy">
            Booker Home is a <strong>limited pilot</strong>. Every job here is priced by call-out fee, hourly
            rate, or a competitive quote — never instant-booked — and only Booker Pros with an admin-verified
            credential for that trade can accept it.
          </div>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tradeServices.map((service) => (
              <div key={service.id} className="card p-6 flex flex-col">
                <h3 className="font-display text-lg font-semibold text-booker-navy">{service.name}</h3>
                <p className="text-sm text-booker-grey mt-1 flex-1">{service.description}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-lg font-semibold text-booker-blue">
                    {service.basePriceJmd !== null ? formatJmd(service.basePriceJmd) : 'Quote required'}
                  </span>
                  <span className="text-xs text-booker-grey">
                    {service.pricingModel === 'hourly' ? 'starting, per hour' : service.pricingModel === 'quote' ? 'starting' : ''}
                  </span>
                </div>
                <Link href="/quote" className="btn-primary mt-4 text-sm py-2.5">Request a quote</Link>
              </div>
            ))}
          </div>
        </>
      )}

      {!isLaundry && !isHome && (
        <div className="mt-8 card p-8 max-w-xl">
          <h2 className="font-display text-xl font-semibold text-booker-navy">
            {category.status === 'waitlist' ? 'Join the waitlist' : category.status === 'enquiries_open' ? 'Enquiries open' : 'Coming soon to this area'}
          </h2>
          <p className="text-sm text-booker-grey mt-2">
            {category.name} is not live yet. Leave your details and we&apos;ll reach out the moment it launches
            in your service area. Nothing here is booked or charged.
          </p>
          {category.slug === 'business' ? (
            <Link href="/business" className="btn-primary mt-4 inline-flex">Go to Booker Business</Link>
          ) : (
            <WaitlistForm categoryId={category.id} categoryName={category.name} />
          )}
        </div>
      )}
    </div>
  );
}
