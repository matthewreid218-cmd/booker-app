'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { readValue, writeValue } from '@/lib/db/local-store';
import { ZONES, BOOKABLE_ZONE_NAMES } from '@/lib/data/zones';

export const PARISHES = ZONES.map((z) => z.name) as Parish[];
export type Parish = 'May Pen' | 'Mandeville' | 'St. Catherine';

interface ParishContextValue {
  parish: Parish;
  setParish: (p: Parish) => void;
  isBookable: boolean;
}

const ParishContext = createContext<ParishContextValue | undefined>(undefined);

export function ParishProvider({ children }: { children: ReactNode }) {
  const [parish, setParishState] = useState<Parish>('May Pen');

  useEffect(() => {
    const stored = readValue<Parish>('selected_parish');
    if (stored && PARISHES.includes(stored)) setParishState(stored);
  }, []);

  const setParish = (p: Parish) => {
    setParishState(p);
    writeValue('selected_parish', p);
  };

  return (
    <ParishContext.Provider value={{ parish, setParish, isBookable: BOOKABLE_ZONE_NAMES.includes(parish) }}>
      {children}
    </ParishContext.Provider>
  );
}

export function useParish() {
  const ctx = useContext(ParishContext);
  if (!ctx) throw new Error('useParish must be used within ParishProvider');
  return ctx;
}
