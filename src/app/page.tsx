'use client';

import Link from 'next/link';
import { categories } from '@/lib/data/categories';
import { CategoryBadge } from '@/components/CategoryBadge';
import { ParishSelector } from '@/components/ParishSelector';
import { useParish } from '@/lib/parish/context';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/integrations/notifications';

const FAQ = [
  { q: 'Which areas is Booker live in?', a: 'May Pen and surrounding Clarendon communities, and Mandeville and surrounding Manchester communities. St. Catherine (Spanish Town, Portmore, Old Harbour) is next — join the waitlist.' },
  { q: 'How is pricing decided?', a: 'Laundry has fixed, published prices. Home services (electrical, plumbing, AC) use call-out fees, hourly rates, or a quote depending on the job — you always see the price before you confirm.' },
  { q: 'Who are Booker Pros?', a: 'Verified local professionals who accept jobs through Booker. Every Booker Pro completes identity verification before their first job; regulated trades require credentials on top of that.' },
  { q: 'Is my payment safe?', a: 'Card payments run in demo mode until a payment gateway is connected — no real funds move until then, and this is always labelled clearly at checkout.' },
];

export default function HomePage() {
  const { parish } = useParish();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-booker-softblue">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="uppercase tracking-widest text-xs font-semibold text-booker-blue mb-4">
              Launching in May Pen &amp; Mandeville
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-booker-navy leading-[1.05]">
              Need it done? <span className="text-booker-blue">Book it with Booker.</span>
            </h1>
            <p className="mt-6 text-lg text-booker-charcoal/80 max-w-md">
              Book laundry pickup, home services, property care and trusted local professionals from one
              simple platform.
            </p>

            <div className="mt-6 card p-4 inline-flex items-center gap-3 bg-white/80">
              <span className="text-sm font-medium text-booker-navy">Booking in:</span>
              <ParishSelector compact />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/services/laundry" className="btn-primary">Book a Service</Link>
              <Link href="/agents" className="btn-secondary">Become a Booker Pro</Link>
            </div>
            <p className="mt-4 text-sm text-booker-grey">
              Laundry is live today in {parish}. Home services are in limited pilot; Clean, Yard, Move, Care
              and Business are rolling out next.
            </p>
          </div>

          <div className="relative">
            <div className="card p-6 rotate-1">
              <div className="flex items-center justify-between mb-4">
                <span className="badge-available">Live in {parish}</span>
                <span className="text-2xl">🧺</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-booker-navy">Two Load Bundle</h3>
              <p className="text-sm text-booker-grey mt-1">Wash, dry and fold. Picked up from your door.</p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-booker-blue">J$10,500</span>
                <span className="text-xs text-booker-grey">starting</span>
              </div>
              <div className="mt-4 h-px bg-booker-softblue" />
              <p className="mt-4 text-xs text-booker-grey">
                Perfect for students home for the weekend, or clearing a backlog between semesters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="bg-booker-navy text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-6 gap-4 text-xs sm:text-sm text-center">
          {['Verified provider process', 'Transparent pricing', 'Real-time booking updates', 'Secure payment architecture', 'Ratings & reviews', 'Customer support'].map((t) => (
            <div key={t} className="text-white/80">{t}</div>
          ))}
        </div>
      </section>

      {/* What Booker does */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-3 gap-8">
        <div>
          <div className="text-booker-blue font-display text-lg font-semibold">For customers</div>
          <p className="text-sm text-booker-grey mt-2">Book, schedule, track, communicate, pay and review — all in one place.</p>
        </div>
        <div>
          <div className="text-booker-red font-display text-lg font-semibold">For Booker Pros</div>
          <p className="text-sm text-booker-grey mt-2">Find jobs, manage availability, build a reputation and track earnings.</p>
        </div>
        <div>
          <div className="text-booker-green font-display text-lg font-semibold">For businesses</div>
          <p className="text-sm text-booker-grey mt-2">Coordinate recurring cleaning, landscaping, maintenance and property services.</p>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white border-y border-booker-softblue">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
          <h2 className="font-display text-3xl font-bold text-booker-navy">Available services</h2>
          <p className="mt-2 text-booker-grey max-w-xl">
            Laundry is live first because it gives us a focused way to prove the marketplace. Everything else
            is being built on the same foundation.
          </p>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <div key={cat.id} className="card p-6 flex flex-col border border-booker-softblue">
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-lg font-semibold text-booker-navy">{cat.name}</h3>
                  <CategoryBadge status={cat.status} />
                </div>
                <p className="text-sm text-booker-grey mt-2 flex-1">{cat.tagline}</p>
                <Link href={`/services/${cat.slug}`} className="btn-ghost mt-4 justify-start px-0">
                  {cat.status === 'available' ? 'Book now →' : cat.status === 'enquiries_open' ? 'Enquire →' : 'Learn more →'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-4 gap-8">
        {[
          { step: 'Choose a service', body: 'Pick from real, priced services or request a quote.' },
          { step: 'Select area & time', body: 'Real available slots based on Booker Pro schedules.' },
          { step: 'Get matched', body: 'An eligible, verified Booker Pro is assigned using transparent scoring.' },
          { step: 'Track & confirm', body: 'Follow every status live, right through to completion.' },
        ].map((item, i) => (
          <div key={item.step}>
            <span className="font-display text-3xl text-booker-softblue font-bold">0{i + 1}</span>
            <h3 className="font-display text-lg font-semibold text-booker-navy mt-2">{item.step}</h3>
            <p className="text-sm text-booker-grey mt-1">{item.body}</p>
          </div>
        ))}
      </section>

      {/* Student laundry teaser */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="card bg-booker-softgreen p-8 md:p-10 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <span className="badge-available">Booker Student Laundry</span>
            <h2 className="font-display text-2xl font-bold text-booker-navy mt-3">Laundry handled between classes.</h2>
            <p className="text-sm text-booker-grey mt-2">
              Affordable pickup, washing, drying, folding and optional pressing for students in Mandeville.
            </p>
            <Link href="/students" className="btn-primary mt-4">See student plans</Link>
          </div>
          <ul className="text-sm text-booker-charcoal space-y-1.5">
            <li>• Weekly recurring laundry plan</li>
            <li>• Semester laundry package</li>
            <li>• Shared booking for roommates</li>
            <li>• Exam-week express service</li>
          </ul>
        </div>
      </section>

      {/* Service locations */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <h2 className="font-display text-2xl font-bold text-booker-navy">Service locations</h2>
        <div className="mt-6 grid sm:grid-cols-3 gap-4">
          <div className="card p-5">
            <div className="font-semibold text-booker-navy">May Pen</div>
            <div className="text-xs text-booker-grey">Clarendon coverage</div>
            <span className="badge-available mt-2 inline-block">Available now</span>
          </div>
          <div className="card p-5">
            <div className="font-semibold text-booker-navy">Mandeville</div>
            <div className="text-xs text-booker-grey">Manchester coverage</div>
            <span className="badge-available mt-2 inline-block">Available now</span>
          </div>
          <div className="card p-5">
            <div className="font-semibold text-booker-navy">St. Catherine</div>
            <div className="text-xs text-booker-grey">Spanish Town, Portmore, Old Harbour</div>
            <span className="badge-waitlist mt-2 inline-block">Join waitlist</span>
          </div>
        </div>
      </section>

      {/* Become a Booker Pro CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="card bg-booker-navy text-booker-white p-10 md:p-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="font-display text-3xl font-bold">Work with Booker.</h2>
            <p className="mt-3 text-booker-white/80">
              Tradespeople, laundry providers, cleaners, landscapers and other professionals can apply and earn
              flexibly. We don&apos;t promise guaranteed income — you build it through real jobs and real ratings.
            </p>
            <Link href="/agents" className="btn-red mt-6">Apply now</Link>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="bg-white/10 rounded-2xl p-4">
              <div className="font-semibold text-booker-green">Standard Laundry</div>
              <div className="text-booker-white/70">J$5,500</div>
            </div>
            <div className="bg-white/10 rounded-2xl p-4">
              <div className="font-semibold text-booker-green">2 Load Bundle</div>
              <div className="text-booker-white/70">J$10,500</div>
            </div>
            <div className="bg-white/10 rounded-2xl p-4">
              <div className="font-semibold text-booker-green">Express</div>
              <div className="text-booker-white/70">+30%</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-16">
        <h2 className="font-display text-2xl font-bold text-booker-navy">Frequently asked</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} className="card p-4">
              <summary className="font-medium text-booker-navy cursor-pointer focus-ring rounded">{item.q}</summary>
              <p className="text-sm text-booker-grey mt-2">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Contact / WhatsApp */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-20 text-center">
        <h2 className="font-display text-2xl font-bold text-booker-navy">Talk to Booker</h2>
        <p className="text-sm text-booker-grey mt-2">Fastest response is on WhatsApp.</p>
        <a href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)} target="_blank" rel="noreferrer" className="btn-red mt-4 inline-flex">
          Message us on WhatsApp
        </a>
      </section>
    </div>
  );
}
