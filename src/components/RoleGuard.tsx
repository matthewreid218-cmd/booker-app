'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/lib/auth/demo-auth';
import { Role } from '@/types';
import Link from 'next/link';

export function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const { user, signIn } = useAuth();

  if (!user || user.role !== role) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-booker-navy">
          Sign in as {role === 'customer' ? 'a customer' : role === 'provider' ? 'a Booker Pro' : 'an admin'}
        </h1>
        <p className="text-sm text-booker-grey mt-2">
          This dashboard is role protected. Use the demo sign-in below to preview it, or go to the full{' '}
          <Link href="/sign-in" className="underline">sign in page</Link>.
        </p>
        <button onClick={() => signIn(role)} className="btn-primary mt-6">
          Continue as demo {role}
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
