import { createEvent, EventAttributes } from 'ics';
import { Booking } from '@/types';

// GOOGLE CALENDAR OAUTH
// ----------------------------------------------------------------------
// Genuine Google Calendar sync (provider busy-period import, auto-adding
// accepted jobs, disconnect flow) requires:
//   1. A Google Cloud project with the Calendar API enabled
//   2. An OAuth 2.0 client ID and secret
//   3. GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI in
//      your environment (see .env.example)
//
// The OAuth exchange and token storage should live in
// src/app/api/integrations/google-calendar/route.ts (server-only route
// - never expose the client secret to the browser). Store the returned
// refresh token encrypted in the provider_calendar_connections table
// (see supabase/migrations/0001_init.sql).
//
// Until those credentials are configured, isGoogleCalendarConfigured()
// returns false and the UI shows "Connect Google Calendar (requires
// setup)" instead of a working button - this file does not pretend a
// connection exists.
// ----------------------------------------------------------------------

export function isGoogleCalendarConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ENABLED === 'true');
}

// This part is real and needs no credentials: generate a downloadable
// .ics file for a booking so the customer can add it to Google Calendar,
// Apple Calendar, Outlook or any calendar app.
export function buildBookingIcs(booking: Booking, serviceName: string, supportUrl: string): string {
  const date = new Date(booking.scheduledFor);
  const event: EventAttributes = {
    start: [date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes()],
    duration: { hours: 1 },
    title: `Booker: ${serviceName} (${booking.bookingNumber})`,
    description: `Your Booker booking ${booking.bookingNumber} for ${serviceName}. Support: ${supportUrl}`,
    status: 'CONFIRMED',
    organizer: { name: 'Booker', email: 'support@booker.jm' },
  };

  const result = createEvent(event);
  if (result.error || !result.value) {
    throw new Error('Could not generate calendar file');
  }
  return result.value;
}

export function downloadIcsInBrowser(icsContent: string, filename: string) {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
