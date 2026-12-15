'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { signInAside } from '@/components/auth-aside';
import { Alert, AuthSplit, Field } from '@/components/ui';
import { api, ApiError, errorMessage } from '@/lib/api';
import { ACCOUNT_TYPE, useSession } from '@/lib/session';

const OTHER_APP_URL = process.env.NEXT_PUBLIC_CREATOR_APP_URL ?? 'http://localhost:3001';

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [otherPortal, setOtherPortal] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    setOtherPortal(false);
    try {
      await api('/auth/login', { body: { email: f.get('email'), password: f.get('password'), accountType: ACCOUNT_TYPE } });
      await refresh();
      router.replace('/');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'verification_required') {
        router.push(`/verify?email=${encodeURIComponent(String(f.get('email')))}`);
        return;
      }
      // Right password, but the account belongs to the other portal.
      if (err instanceof ApiError && err.code === 'not_found') setOtherPortal(true);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplit title="Sign in" subtitle="Welcome back. Sign in to your organization account." aside={signInAside}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <Alert>
            {error}
            {otherPortal && (
              <>
                {'. '}This email has a creator account:{' '}
                <a href={`${OTHER_APP_URL}/login`} className="font-semibold underline">sign in to the creator portal</a>.
              </>
            )}
          </Alert>
        )}
        <Field label="Email" id="email" type="email" autoComplete="email" required />
        <Field label="Password" id="password" type="password" autoComplete="current-password" required />
        <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className="mt-6 flex justify-between text-sm">
        <Link href="/register" className="text-link underline">Create an account</Link>
        <Link href="/forgot-password" className="text-link underline">Forgot password?</Link>
      </div>
    </AuthSplit>
  );
}
