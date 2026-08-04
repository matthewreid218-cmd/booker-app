import Link from 'next/link';
import { categories } from '@/lib/data/categories';
import { CategoryBadge } from '@/components/CategoryBadge';

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">Services</h1>
      <p className="mt-2 text-booker-grey max-w-xl">
        Choose a category to see real pricing and book, or join the waitlist for what&apos;s coming next.
      </p>
      <div className="mt-8 grid sm:grid-cols-2 gap-5">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/services/${cat.slug}`}
            className="card p-6 flex flex-col hover:shadow-lg transition-shadow focus-ring"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-display text-lg font-semibold text-booker-navy">{cat.name}</h2>
              <CategoryBadge status={cat.status} />
            </div>
            <p className="text-sm text-booker-grey mt-2">{cat.tagline}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
