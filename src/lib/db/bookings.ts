'use client';

import { v4 as uuid } from 'uuid';
import { Booking, BookingStage, Role } from '@/types';
import { readCollection, upsert, writeCollection } from './local-store';

const KEY = 'bookings';

export function listBookings(): Booking[] {
  return readCollection<Booking>(KEY).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getBooking(id: string): Booking | undefined {
  return listBookings().find((b) => b.id === id);
}

export function createBooking(input: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'statusHistory' | 'stage'>): Booking {
  const id = uuid();
  const bookingNumber = `BKR-${Math.floor(100000 + Math.random() * 900000)}`;
  const createdAt = new Date().toISOString();
  const booking: Booking = {
    ...input,
    id,
    bookingNumber,
    createdAt,
    stage: 'booking_confirmed',
    statusHistory: [
      { id: uuid(), bookingId: id, stage: 'booking_confirmed', actor: 'customer', createdAt },
      { id: uuid(), bookingId: id, stage: 'searching_for_booker', actor: 'admin', createdAt },
    ],
  };
  booking.stage = 'searching_for_booker';
  upsert(KEY, booking);
  return booking;
}

export function advanceBookingStage(bookingId: string, stage: BookingStage, actor: Role, note?: string): Booking | undefined {
  const bookings = listBookings();
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return undefined;
  booking.stage = stage;
  booking.statusHistory.push({
    id: uuid(),
    bookingId,
    stage,
    actor,
    note,
    createdAt: new Date().toISOString(),
  });
  upsert(KEY, booking);
  return booking;
}

export function assignProvider(bookingId: string, providerId: string): Booking | undefined {
  const bookings = listBookings();
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return undefined;
  booking.providerId = providerId;
  booking.stage = 'booker_assigned';
  booking.statusHistory.push({
    id: uuid(),
    bookingId,
    stage: 'booker_assigned',
    actor: 'admin',
    createdAt: new Date().toISOString(),
  });
  upsert(KEY, booking);
  return booking;
}

export function seedDemoBookingsIfEmpty() {
  const existing = readCollection<Booking>(KEY);
  if (existing.length > 0) return;
  writeCollection(KEY, []);
}

export const LAUNDRY_STAGE_ORDER: BookingStage[] = [
  'booking_confirmed',
  'searching_for_booker',
  'booker_assigned',
  'booker_en_route',
  'picked_up',
  'sorting',
  'washing',
  'drying',
  'folding',
  'pressing',
  'quality_check',
  'out_for_delivery',
  'delivered',
  'customer_confirmed',
  'completed',
];

export const STAGE_LABELS: Record<BookingStage, string> = {
  booking_confirmed: 'Booking confirmed',
  searching_for_booker: 'Searching for a Booker Pro',
  booker_assigned: 'Booker Pro assigned',
  booker_en_route: 'Booker Pro en route',
  picked_up: 'Picked up',
  sorting: 'Sorting',
  washing: 'Washing',
  drying: 'Drying',
  folding: 'Folding',
  pressing: 'Pressing',
  quality_check: 'Quality check',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  customer_confirmed: 'Customer confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_provider_available: 'No provider available',
};
