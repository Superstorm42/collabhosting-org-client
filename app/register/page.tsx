'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { registerAside } from '@/components/auth-aside';
import { Alert, AuthSplit, Field } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { ACCOUNT_TYPE } from '@/lib/session';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api('/auth/register', { body: { email: f.get('email'), password: f.get('password'), displayName: f.get('displayName'), accountType: ACCOUNT_TYPE } });
      router.push(`/verify?email=${encodeURIComponent(String(f.get('email')))}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplit title="Create your organization account" subtitle="Free for brands/organizations. You'll add your organization details after signing up." aside={registerAside}>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Your name" id="displayName" autoComplete="name" required maxLength={120} />
        <Field label="Email" id="email" type="email" autoComplete="email" required />
        <Field label="Password" id="password" type="password" autoComplete="new-password" required minLength={12} hint="At least 12 characters." />
        <button className="btn w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-sm">Already registered? <Link href="/login" className="text-link underline">Sign in</Link></p>
    </AuthSplit>
  );
}
