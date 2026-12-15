'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, AuthCard, Field } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function VerifyPage() {
  const router = useRouter();
  const { refresh } = useSession();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get('email') ?? '');
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api('/auth/verify-email', { body: { email: f.get('email'), code: f.get('code') } });
      await refresh();
      router.replace('/');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    await api('/auth/verify-email/resend', { body: { email } }).catch(() => undefined);
    setInfo('If the address is awaiting verification, a new code has been sent.');
  }

  return (
    <AuthCard title="Verify your email">
      <p className="mb-4 text-sm text-muted">Enter the 6-digit code we emailed you. It expires in 15 minutes.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {info && <Alert kind="info">{info}</Alert>}
        <Field label="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Code" id="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required />
        <button className="btn w-full" disabled={busy}>Verify</button>
      </form>
      <button className="mt-4 text-sm text-link underline" onClick={resend} disabled={!email}>Send a new code</button>
    </AuthCard>
  );
}
