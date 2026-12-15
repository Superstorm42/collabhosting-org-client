'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Field, Loading } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { ASSURANCE_LABEL, type Option, type Organization } from '@/lib/org-types';
import { useRequireUser } from '@/lib/session';
import type { Workspaces } from '@/lib/types';

export default function Home() {
  const { user, loading } = useRequireUser();
  const [ws, setWs] = useState<Workspaces | null>(null);
  const [countries, setCountries] = useState<Option[]>([]);
  const [industries, setIndustries] = useState<Option[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [me, c, i] = await Promise.all([
      api<{ data: Workspaces }>('/me'),
      api<{ data: Option[] }>('/reference/countries'),
      api<{ data: Option[] }>('/reference/industries'),
    ]);
    setWs(me.data);
    setCountries(c.data);
    setIndustries(i.data);
  }, []);
  useEffect(() => {
    if (user) load().catch((e) => setError(errorMessage(e)));
  }, [user, load]);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(null);
    try {
      await api('/organizations', {
        body: {
          name: f.get('name'),
          countryCode: f.get('countryCode'),
          industryCode: f.get('industryCode') || undefined,
          websiteUrl: f.get('websiteUrl') || undefined,
          representativeTitle: f.get('representativeTitle') || undefined,
        },
      });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (loading || !user || !ws) return <Loading />;
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="card" aria-labelledby="orgs">
        <h1 id="orgs" className="text-xl font-bold">Your organizations</h1>
        <ul className="mt-4 divide-y divide-border">
          {ws.organizations.map((o) => (
            <li key={o.id} className="flex items-center justify-between py-3">
              <div>
                <Link href={`/o/${o.id}`} className="font-medium text-link underline">{o.name}</Link>
                <p className="text-xs text-muted">{o.role} · {ASSURANCE_LABEL[o.assuranceLevel as Organization['assuranceLevel']] ?? o.assuranceLevel}</p>
              </div>
              <Link className="btn-secondary" href={`/o/${o.id}/discover`}>Discover</Link>
            </li>
          ))}
          {!ws.organizations.length && <li className="py-3 text-sm text-muted">You are not a member of any organization yet.</li>}
        </ul>
      </section>
      <section className="card" aria-labelledby="create">
        <h2 id="create" className="text-xl font-bold">Register an organization</h2>
        <form onSubmit={create} className="mt-4 space-y-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Organization name" id="name" required maxLength={200} />
          <div>
            <label className="label" htmlFor="countryCode">Country</label>
            <select id="countryCode" name="countryCode" className="input" required defaultValue="">
              <option value="" disabled>Select a country</option>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="industryCode">Industry</label>
            <select id="industryCode" name="industryCode" className="input" defaultValue="">
              <option value="">Select an industry</option>
              {industries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
          <Field label="Website (if available)" id="websiteUrl" type="url" placeholder="https://" />
          <Field label="Your designation" id="representativeTitle" placeholder="e.g. Marketing Manager" />
          <button className="btn w-full">Create organization</button>
        </form>
      </section>
    </div>
  );
}
