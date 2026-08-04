'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/lib/auth/demo-auth';
import { ParishSelector } from '@/components/ParishSelector';

export function SiteHeader() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const dashboardHref =
    user?.role === 'provider' ? '/dashboard/provider' : user?.role === 'admin' ? '/dashboard/admin' : '/dashboard/customer';

  return (
    <header className="sticky top-0 z-40 bg-booker-white/95 backdrop-blur border-b border-booker-softblue">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 focus-ring rounded">
          <Image src="/icons/icon-192.png" alt="Booker" width={32} height={32} className="rounded-lg" />
          <span className="font-display text-xl font-bold text-booker-navy">booker</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-booker-charcoal">
          <Link href="/services" className="hover:text-booker-blue focus-ring rounded">Services</Link>
          <Link href="/how-it-works" className="hover:text-booker-blue focus-ring rounded">How It Works</Link>
          <Link href="/students" className="hover:text-booker-blue focus-ring rounded">For Students</Link>
          <Link href="/business" className="hover:text-booker-blue focus-ring rounded">For Businesses</Link>
          <Link href="/agents" className="hover:text-booker-blue focus-ring rounded">Become a Booker Pro</Link>
          <Link href="/dashboard/customer" className="hover:text-booker-blue focus-ring rounded">Track Booking</Link>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <ParishSelector compact />
          {user ? (
            <>
              <Link href={dashboardHref} className="btn-ghost text-sm py-2">
                {user.name}
              </Link>
              <button onClick={signOut} className="btn-ghost text-sm py-2">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="btn-ghost text-sm py-2">Sign in</Link>
              <Link href="/book" className="btn-primary text-sm py-2.5">Book a Service</Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden focus-ring rounded p-2"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-booker-softblue bg-booker-white px-4 py-3 flex flex-col gap-1">
          <div className="py-2"><ParishSelector compact /></div>
          <Link href="/services" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>Services</Link>
          <Link href="/how-it-works" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>How It Works</Link>
          <Link href="/students" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>For Students</Link>
          <Link href="/business" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>For Businesses</Link>
          <Link href="/agents" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>Become a Booker Pro</Link>
          <Link href="/dashboard/customer" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>Track Booking</Link>
          {user ? (
            <>
              <Link href={dashboardHref} className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>{user.name}</Link>
              <button className="py-2 text-left focus-ring rounded" onClick={() => { signOut(); setOpen(false); }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="py-2 focus-ring rounded" onClick={() => setOpen(false)}>Sign in</Link>
              <Link href="/book" className="btn-primary mt-2" onClick={() => setOpen(false)}>Book a Service</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
