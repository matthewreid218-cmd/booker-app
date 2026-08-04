import { Suspense } from 'react';
import { BookingWizard } from '@/components/booking/BookingWizard';

export default function BookPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <Suspense fallback={<p className="text-booker-grey">Loading booking form...</p>}>
        <BookingWizard />
      </Suspense>
    </div>
  );
}
