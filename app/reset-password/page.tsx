'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Alert, AuthCard, Field } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';

/** The reset token arrives in the URL fragment (#token=...), which is never sent to any server. */
export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setToken(new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');
    history.replaceState(null, '', window.location.pathname);
  }, []);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api('/auth/password-reset/confirm', { body: { token, password: f.get('password') } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  }
  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <Alert kind="success">Password updated. All other sessions were signed out. <Link className="underline" href="/login">Sign in</Link></Alert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}
          {!token && <Alert>This link is missing its token. Request a new reset email.</Alert>}
          <Field label="New password" id="password" type="password" autoComplete="new-password" minLength={12} required />
          <button className="btn w-full" disabled={!token}>Update password</button>
        </form>
      )}
    </AuthCard>
  );
}
