'use client';

import { useState } from 'react';
import { Alert, AuthCard, Field } from '@/components/ui';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await api('/auth/password-reset/request', { body: { email: f.get('email') } }).catch(() => undefined);
    setSent(true);
  }
  return (
    <AuthCard title="Reset your password">
      {sent ? (
        <Alert kind="info">If an account exists for that email, we have sent a reset link.</Alert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Email" id="email" type="email" autoComplete="email" required />
          <button className="btn w-full">Send reset link</button>
        </form>
      )}
    </AuthCard>
  );
}
