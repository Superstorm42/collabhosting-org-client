'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Alert, AuthCard, Loading } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useRequireUser } from '@/lib/session';

/** Invitation token arrives in the URL fragment and is never sent anywhere except the accept call body. */
export default function AcceptInvitation() {
  const { user } = useRequireUser();
  const [state, setState] = useState<{ ok?: string; error?: string } | null>(null);
  useEffect(() => {
    if (!user) return;
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (!token) {
      setState({ error: 'This invitation link is incomplete.' });
      return;
    }
    api<{ data: { id: string; name: string } }>('/invitations/accept', { body: { token } })
      .then((r) => {
        history.replaceState(null, '', window.location.pathname);
        setState({ ok: r.data.id });
      })
      .catch((e) => setState({ error: errorMessage(e) }));
  }, [user]);
  if (!state) return <Loading />;
  return (
    <AuthCard title="Organization invitation">
      {state.ok ? (
        <Alert kind="success">You joined the organization. <Link className="underline" href={`/o/${state.ok}`}>Open it</Link></Alert>
      ) : (
        <Alert>{state.error} Sign in with the email address the invitation was sent to.</Alert>
      )}
    </AuthCard>
  );
}
