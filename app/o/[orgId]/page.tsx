'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Field, Loading } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { ASSURANCE_LABEL, type Organization, type Verification } from '@/lib/org-types';
import { useRequireUser } from '@/lib/session';

interface Member { id: string; displayName: string; email: string; role: string; title: string | null }

export default function OrganizationPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const { user } = useRequireUser();
  const [org, setOrg] = useState<Organization | null>(null);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [codeSent, setCodeSent] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const [o, v, m] = await Promise.all([
      api<{ data: Organization }>(`/organizations/${orgId}`),
      api<{ data: { verifications: Verification[] } }>(`/organizations/${orgId}/verifications`),
      api<{ data: Member[] }>(`/organizations/${orgId}/members`),
    ]);
    setOrg(o.data);
    setVerifications(v.data.verifications);
    setMembers(m.data);
  }, [orgId]);
  useEffect(() => {
    if (user) load().catch((e) => setMsg({ kind: 'error', text: errorMessage(e) }));
  }, [user, load]);

  const run = (fn: () => Promise<unknown>, success: string) => async () => {
    try {
      await fn();
      setMsg({ kind: 'success', text: success });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    }
  };

  async function sendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('businessEmail');
    await run(async () => {
      const r = await api<{ data: { isPublicProvider: boolean } }>(`/organizations/${orgId}/verifications/email`, { body: { businessEmail: email } });
      setCodeSent(true);
      if (r.data.isPublicProvider) {
        setMsg({ kind: 'info', text: 'Public mailbox providers confirm mailbox control only. Submit documents for business verification.' });
      }
    }, 'Code sent.')();
  }
  async function confirmCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get('code');
    await run(() => api(`/organizations/${orgId}/verifications/email/confirm`, { body: { code } }), 'Email confirmed. If your domain matches your website, it is now queued for review.')();
  }
  async function submitDocs(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await run(() => api(`/organizations/${orgId}/verifications/documents`, { form }), 'Documents submitted for review.')();
  }
  async function invite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(() => api(`/organizations/${orgId}/invitations`, { body: { email: f.get('email'), role: f.get('role') } }), 'Invitation sent.')();
  }

  if (!org) return msg ? <div className="mt-8"><Alert>{msg.text}</Alert></div> : <Loading />;
  const canVerify = org.myRole === 'owner' || org.myRole === 'admin';

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{org.name}</h1>
          <p className="text-sm text-muted">Verification: <strong>{ASSURANCE_LABEL[org.assuranceLevel]}</strong> · Your role: {org.myRole}</p>
        </div>
        <Link href={`/o/${org.id}/discover`} className="btn">Discover creators</Link>
      </div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {org.assuranceLevel !== 'domain_verified' && org.assuranceLevel !== 'business_verified' && (
        <Alert kind="info">Creator discovery and outreach unlock after domain or business verification. Until then you can finish onboarding.</Alert>
      )}

      {org.assuranceLevel === 'business_verified' && (
        <Alert kind="success">Fully verified: your business documents have been reviewed. Discovery, outreach and messaging are all unlocked.</Alert>
      )}

      {canVerify && org.assuranceLevel !== 'business_verified' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card" aria-labelledby="email-verify">
            <h2 id="email-verify" className="text-lg font-semibold">1. Confirm your business email</h2>
            <form onSubmit={sendCode} className="mt-3 space-y-3">
              <Field label="Business email" id="businessEmail" type="email" required />
              <button className="btn-secondary">Send code</button>
            </form>
            {codeSent && (
              <form onSubmit={confirmCode} className="mt-4 space-y-3">
                <Field label="6-digit code" id="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
                <button className="btn">Confirm</button>
              </form>
            )}
          </section>
          <section className="card" aria-labelledby="docs">
            <h2 id="docs" className="text-lg font-semibold">2. Or submit business documents</h2>
            <p className="mt-1 text-xs text-muted">Trade license, registration, incorporation or tax registration. A business card alone is not enough. Files are encrypted and seen only by reviewers.</p>
            <form onSubmit={submitDocs} className="mt-3 space-y-3">
              <Field label="Representative name" id="representativeName" required />
              <Field label="Representative designation" id="representativeTitle" required />
              <Field label="Registration number (optional)" id="registrationNumber" />
              <div>
                <label className="label" htmlFor="documentTypes">Document type</label>
                <select id="documentTypes" name="documentTypes" className="input">
                  <option value="trade_license">Trade license</option>
                  <option value="registration_certificate">Registration certificate</option>
                  <option value="incorporation_certificate">Incorporation certificate</option>
                  <option value="tax_registration">Tax registration</option>
                  <option value="representative_authorization">Representative authorization</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="files">File (PDF or image)</label>
                <input id="files" name="files" type="file" accept="application/pdf,image/*" required className="text-sm" />
              </div>
              <button className="btn-secondary">Submit for review</button>
            </form>
          </section>
        </div>
      )}

      <section className="card" aria-labelledby="history">
        <h2 id="history" className="text-lg font-semibold">Verification history</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b text-muted"><th className="py-2 pr-4">Method</th><th className="pr-4">Level</th><th className="pr-4">Status</th><th className="pr-4">Note</th></tr></thead>
            <tbody>
              {verifications.map((v) => (
                <tr key={v.id} className="border-b last:border-0">
                  <td className="py-2 pr-4">{v.method}</td><td className="pr-4">{v.assuranceLevel}</td><td className="pr-4">{v.status}</td><td className="pr-4">{v.decisionReason ?? '—'}</td>
                </tr>
              ))}
              {!verifications.length && <tr><td colSpan={4} className="py-3 text-muted">Nothing submitted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="team">
        <h2 id="team" className="text-lg font-semibold">Team</h2>
        <ul className="mt-3 divide-y divide-border text-sm">
          {members.map((m) => <li key={m.id} className="py-2">{m.displayName} · {m.email} · <span className="font-medium">{m.role}</span></li>)}
        </ul>
        {org.myRole === 'owner' && (
          <form onSubmit={invite} className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
            <input name="email" type="email" required className="input" placeholder="teammate@company.com" aria-label="Invitee email" />
            <select name="role" className="input" aria-label="Role">
              <option value="admin">Admin</option>
              <option value="campaign_manager">Campaign manager</option>
              <option value="analyst">Analyst (read-only)</option>
            </select>
            <button className="btn-secondary">Invite</button>
          </form>
        )}
      </section>
    </div>
  );
}
