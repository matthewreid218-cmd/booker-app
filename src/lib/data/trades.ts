import { Service } from '@/types';

// Booker Home is a Limited Pilot: these services are visible and bookable
// as call-out or quote requests, but every job requires a Booker Pro with
// the matching admin-approved credential before it can be accepted (see
// provider_credentials in the schema). No electrical or gas work should
// ever be instant-booked without that check.
export const tradeServices: Service[] = [
  {
    id: 'svc-electrical-wiring',
    categoryId: 'cat-home',
    slug: 'electrical-wiring',
    name: 'Wire Running & Circuit Work',
    description: 'New circuit runs, outlet and switch installs, panel troubleshooting. Licensed electrician required.',
    pricingModel: 'hourly',
    basePriceJmd: 4500,
    minimumChargeJmd: 4500,
    estimatedDurationMinutes: 120,
    instantBooking: false,
    requiresQuote: true,
    addons: [
      { id: 'addon-callout-elec', serviceId: 'svc-electrical-wiring', name: 'Call-out fee', priceJmd: 1500, unit: 'flat' },
    ],
    requiredQuestions: ['Describe the electrical work needed', 'Is this a new install or a repair?', 'Property type?'],
  },
  {
    id: 'svc-ac-install',
    categoryId: 'cat-home',
    slug: 'ac-installation',
    name: 'AC Installation & Servicing',
    description: 'Split-unit installation, gas recharge, and routine servicing. Final price depends on unit size and site access.',
    pricingModel: 'quote',
    basePriceJmd: 12000,
    minimumChargeJmd: 12000,
    estimatedDurationMinutes: 180,
    instantBooking: false,
    requiresQuote: true,
    addons: [],
    requiredQuestions: ['New installation or servicing?', 'Unit size (BTU) if known', 'Ground floor or upper floor?'],
  },
  {
    id: 'svc-plumbing-repair',
    categoryId: 'cat-home',
    slug: 'plumbing-repair',
    name: 'Plumbing Repair',
    description: 'Leak repair, fixture install, drain clearing. Emergency call-outs available where a Booker Pro is on call.',
    pricingModel: 'hourly',
    basePriceJmd: 4000,
    minimumChargeJmd: 4000,
    estimatedDurationMinutes: 90,
    instantBooking: false,
    requiresQuote: true,
    addons: [
      { id: 'addon-callout-plumb', serviceId: 'svc-plumbing-repair', name: 'Call-out fee', priceJmd: 1500, unit: 'flat' },
      { id: 'addon-emergency-plumb', serviceId: 'svc-plumbing-repair', name: 'Emergency / active leak surcharge', priceJmd: 2000, unit: 'flat' },
    ],
    requiredQuestions: ['Describe the issue', 'Is there an active leak?', 'Access instructions'],
  },
  {
    id: 'svc-handyman',
    categoryId: 'cat-home',
    slug: 'handyman',
    name: 'General Handyman',
    description: 'Furniture assembly, mounting, small repairs and other odd jobs.',
    pricingModel: 'hourly',
    basePriceJmd: 3000,
    minimumChargeJmd: 3000,
    estimatedDurationMinutes: 60,
    instantBooking: false,
    requiresQuote: true,
    addons: [],
    requiredQuestions: ['What needs to be done?'],
  },
];

export function getTradeServiceBySlug(slug: string): Service | undefined {
  return tradeServices.find((s) => s.slug === slug);
}
