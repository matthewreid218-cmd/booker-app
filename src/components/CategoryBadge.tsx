import { CategoryStatus } from '@/types';

const LABELS: Record<CategoryStatus, string> = {
  available: 'Available now',
  pilot: 'Limited pilot',
  coming_soon: 'Coming soon',
  waitlist: 'Join waitlist',
  enquiries_open: 'Enquiries open',
};

const CLASSES: Record<CategoryStatus, string> = {
  available: 'badge-available',
  pilot: 'badge-pilot',
  coming_soon: 'badge-coming-soon',
  waitlist: 'badge-waitlist',
  enquiries_open: 'badge-pilot',
};

export function CategoryBadge({ status }: { status: CategoryStatus }) {
  return <span className={CLASSES[status]}>{LABELS[status]}</span>;
}
