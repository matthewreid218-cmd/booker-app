import { PriceBreakdown } from '@/types';

export interface BookingPriceInput {
  serviceBasePriceJmd: number;
  additionalLoads: number; // beyond the base bundle
  pressingShirts: number;
  pressingPants: number;
  pressingUniforms: number;
  pressingLabCoats: number;
  bulkyItems: number;
  babyWashing: boolean;
  babyDrying: boolean;
  babyIroning: boolean;
  babyHandling: boolean;
  expressService: boolean;
  promoDiscountJmd?: number;
  walletCreditJmd?: number;
}

// Rates sourced directly from the Booker Laundry pricing table. Admins
// can override these via app_settings once the admin dashboard is
// connected to Supabase; see supabase/migrations/0001_init.sql.
export const RATES = {
  additionalLoadJmd: 5500,
  pressingShirtJmd: 400,
  pressingPantsJmd: 500,
  pressingUniformJmd: 450,
  pressingLabCoatJmd: 500,
  bulkyItemStartingJmd: 3500,
  babyWashingJmd: 2200,
  babyDryingJmd: 1800,
  babyIroningJmd: 1500,
  babyHandlingJmd: 1000,
  expressSurchargeRate: 0.3,
  gctRate: 0.15, // Jamaica's General Consumption Tax standard rate; confirm current rate with your accountant before going live
  processingFeeRate: 0.025, // placeholder until a real payment gateway is connected
};

export function calculateBookingPrice(input: BookingPriceInput): PriceBreakdown {
  const subtotalJmd = input.serviceBasePriceJmd + input.additionalLoads * RATES.additionalLoadJmd;

  const pressingJmd =
    input.pressingShirts * RATES.pressingShirtJmd +
    input.pressingPants * RATES.pressingPantsJmd +
    input.pressingUniforms * RATES.pressingUniformJmd +
    input.pressingLabCoats * RATES.pressingLabCoatJmd;
  const bulkyJmd = input.bulkyItems * RATES.bulkyItemStartingJmd;
  const babyJmd =
    (input.babyWashing ? RATES.babyWashingJmd : 0) +
    (input.babyDrying ? RATES.babyDryingJmd : 0) +
    (input.babyIroning ? RATES.babyIroningJmd : 0) +
    (input.babyHandling ? RATES.babyHandlingJmd : 0);
  const addonsJmd = pressingJmd + bulkyJmd + babyJmd;

  const expressFeeJmd = input.expressService
    ? Math.round((subtotalJmd + addonsJmd) * RATES.expressSurchargeRate)
    : 0;

  const promoDiscountJmd = input.promoDiscountJmd ?? 0;
  const walletCreditJmd = input.walletCreditJmd ?? 0;

  const preTaxTotal = Math.max(0, subtotalJmd + addonsJmd + expressFeeJmd - promoDiscountJmd - walletCreditJmd);
  const gctJmd = Math.round(preTaxTotal * RATES.gctRate);
  const processingFeeJmd = Math.round(preTaxTotal * RATES.processingFeeRate);

  const totalJmd = preTaxTotal + gctJmd + processingFeeJmd;

  return {
    subtotalJmd,
    addonsJmd,
    expressFeeJmd,
    promoDiscountJmd,
    walletCreditJmd,
    gctJmd,
    processingFeeJmd,
    totalJmd,
  };
}

export function formatJmd(amount: number): string {
  return new Intl.NumberFormat('en-JM', {
    style: 'currency',
    currency: 'JMD',
    maximumFractionDigits: 0,
  }).format(amount);
}
