// Core domain types. These mirror the Supabase table shapes defined in
// supabase/migrations/0001_init.sql so the demo adapter and the live
// Supabase adapter can be swapped without touching UI code.

export type Role = 'customer' | 'provider' | 'admin';

export type CategoryStatus = 'available' | 'pilot' | 'coming_soon' | 'waitlist' | 'enquiries_open';

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  status: CategoryStatus;
  sortOrder: number;
}

export type PricingModel = 'fixed' | 'hourly' | 'per_unit' | 'quote';

export interface ServiceAddon {
  id: string;
  serviceId: string;
  name: string;
  priceJmd: number;
  unit?: string; // e.g. "per shirt"
}

export interface Service {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  pricingModel: PricingModel;
  basePriceJmd: number | null; // null when pricingModel is 'quote'
  minimumChargeJmd: number | null;
  estimatedDurationMinutes: number;
  instantBooking: boolean;
  requiresQuote: boolean;
  addons: ServiceAddon[];
  requiredQuestions: string[];
}

export type BookingStage =
  | 'booking_confirmed'
  | 'searching_for_booker'
  | 'booker_assigned'
  | 'booker_en_route'
  | 'picked_up'
  | 'sorting'
  | 'washing'
  | 'drying'
  | 'folding'
  | 'pressing'
  | 'quality_check'
  | 'out_for_delivery'
  | 'delivered'
  | 'customer_confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_provider_available';

export interface BookingAnswer {
  question: string;
  answer: string;
}

export interface BookingStatusEvent {
  id: string;
  bookingId: string;
  stage: BookingStage;
  note?: string;
  actor: Role;
  createdAt: string; // ISO timestamp
}

export interface Address {
  id: string;
  customerId: string;
  label: string;
  line1: string;
  community: string;
  parish: 'May Pen' | 'Mandeville' | 'St. Catherine';
  accessNotes?: string;
  lat?: number;
  lng?: number;
}

export interface PriceBreakdown {
  subtotalJmd: number;
  addonsJmd: number;
  expressFeeJmd: number;
  promoDiscountJmd: number;
  walletCreditJmd: number;
  gctJmd: number;
  processingFeeJmd: number;
  totalJmd: number;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  serviceId: string;
  addressId: string;
  scheduledFor: string; // ISO timestamp
  expressService: boolean;
  babyAndSensitive: boolean;
  babyAndSensitiveOptions?: {
    washing: boolean;
    drying: boolean;
    ironing: boolean;
    handling: boolean;
    fragranceFree: boolean;
    dyeFree: boolean;
    hypoallergenic: boolean;
    separateWash: boolean;
    customerSuppliedDetergent: boolean;
    extraRinse: boolean;
    specialInstructions?: string;
  };
  pressingShirts: number;
  pressingPants: number;
  pressingUniforms: number;
  pressingLabCoats: number;
  bulkyItems: number;
  loads: number;
  answers: BookingAnswer[];
  photos: string[];
  providerId?: string;
  stage: BookingStage;
  price: PriceBreakdown;
  paymentMethod: 'card' | 'bank_transfer' | 'cash' | 'wallet' | 'corporate_invoice';
  paymentStatus: 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  createdAt: string;
  statusHistory: BookingStatusEvent[];
}


export interface ProviderProfile {
  id: string;
  userId: string;
  displayName: string;
  parish: 'May Pen' | 'Mandeville' | 'St. Catherine';
  servicesOffered: string[]; // service ids
  serviceRadiusKm: number;
  rating: number;
  completionRate: number; // 0-1
  onTimeRate: number; // 0-1
  responseTimeMinutes: number;
  cancellationRate: number; // 0-1
  activeJobs: number;
  verification: {
    identity: 'pending' | 'verified' | 'rejected';
    certificates: 'pending' | 'verified' | 'not_required';
    proofOfAddress: 'pending' | 'verified';
    references: 'pending' | 'verified';
    backgroundCheck: 'not_started' | 'in_progress' | 'passed' | 'failed';
  };
  googleCalendarConnected: boolean;
  weeklyAvailability: Record<string, { start: string; end: string }[]>; // "monday" -> slots
  blockedDates: string[];
  payoutDetails?: { method: 'bank_transfer'; accountLast4: string };
}

export interface MatchScoreBreakdown {
  providerId: string;
  providerName: string;
  score: number; // 0-100
  factors: { label: string; weight: number; value: number; contribution: number }[];
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  overall: number;
  punctuality: number;
  communication: number;
  quality: number;
  professionalism: number;
  value: number;
  comment?: string;
  providerResponse?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  bookingId?: string;
  customerId: string;
  subject: string;
  status: 'open' | 'pending' | 'resolved';
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  customerId: string;
  amountJmd: number;
  type: 'referral_credit' | 'promo_credit' | 'refund_credit' | 'redemption';
  expiresAt?: string;
  createdAt: string;
}

export interface DemoUser {
  id: string;
  role: Role;
  name: string;
  email: string;
}

export type QuoteRequestStatus = 'open' | 'quoted' | 'accepted' | 'closed' | 'cancelled';

export interface QuoteRequest {
  id: string;
  customerId: string;
  categorySlug: string; // e.g. 'home', 'laundry'
  serviceId?: string;
  title: string;
  description: string;
  urgency: 'flexible' | 'this_week' | 'urgent';
  parish: string;
  community: string;
  photos: string[];
  status: QuoteRequestStatus;
  acceptedQuoteId?: string;
  createdAt: string;
}

export interface Quote {
  id: string;
  requestId: string;
  providerId: string;
  amountJmd: number;
  note: string;
  etaHours: number;
  createdAt: string;
}
