'use client';

import { useParish } from '@/lib/parish/context';
import { ZONES } from '@/lib/data/zones';

export function ParishSelector({ compact = false }: { compact?: boolean }) {
  const { parish, setParish } = useParish();

  return (
    <label className={compact ? 'inline-flex items-center gap-2 text-sm' : 'flex items-center gap-2'}>
      {!compact && <span className="text-sm font-medium text-booker-navy">Service area</span>}
      <select
        value={parish}
        onChange={(e) => setParish(e.target.value as typeof parish)}
        aria-label="Choose your service area"
        className={
          compact
            ? 'rounded-full border border-booker-softblue bg-white px-3 py-1.5 text-xs font-medium text-booker-navy focus-ring'
            : 'rounded-lg border border-booker-softblue px-3 py-2 text-sm focus-ring'
        }
      >
        {ZONES.map((z) => (
          <option key={z.id} value={z.name}>
            {z.name}{z.status === 'waitlist' ? ' (waitlist)' : ''}
          </option>
        ))}
      </select>
    </label>
  );
}
