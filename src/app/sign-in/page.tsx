'use client';

import { useAuth } from '@/lib/auth/demo-auth';
import { useRouter } from 'next/navigation';
import { Role } from '@/types';

export default function SignInPage() {
  const { signIn } = useAuth();
  const router = useRouter();

  function handle(role: Role) {
    signIn(role);
    router.push(role === 'provider' ? '/dashboard/provider' : role === 'admin' ? '/dashboard/admin' : '/dashboard/customer');
  }

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-booker-navy">Sign in</h1>
      <p className="text-sm text-booker-grey mt-2">
        Real email and password sign in, phone verification and password recovery run through Supabase Auth.
        Add your Supabase project keys to <code>.env.local</code> (see <code>.env.example</code>) to switch this
        page from demo mode to a real sign in form.
      </p>

      <div className="mt-8 card p-6">
        <p className="text-sm font-semibold text-booker-navy mb-1">Demo sign in <span className="badge-demo ml-1">Demo</span></p>
        <p className="text-xs text-booker-grey mb-4">Preview any of the three role-protected dashboards.</p>
        <div className="flex flex-col gap-3">
          <button onClick={() => handle('customer')} className="btn-primary">Continue as customer</button>
          <button onClick={() => handle('provider')} className="btn-secondary">Continue as Booker Pro</button>
          <button onClick={() => handle('admin')} className="btn-ghost border border-booker-softblue">Continue as admin</button>
        </div>
      </div>
    </div>
  );
}
