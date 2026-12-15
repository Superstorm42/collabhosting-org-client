'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import type { DiscoveryResult, Option } from '@/lib/org-types';
import { useRequireUser } from '@/lib/session';

interface Niche { id: string; name: string; depth: number }
interface Meta { page: number; totalPages: number; total: number; semantics: string }

const fmt = (n: number | null) => (n === null ? 'unknown' : n.toLocaleString());

export default function DiscoverPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const { user } = useRequireUser();
  const [countries, setCountries] = useState<Option[]>([]);
  const [languages, setLanguages] = useState<Array<{ tag: string; name: string }>>([]);
  const [platforms, setPlatforms] = useState<Option[]>([]);
  const [niches, setNiches] = useState<Niche[]>([]);
  const [results, setResults] = useState<DiscoveryResult[] | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [query, setQuery] = useState<URLSearchParams>(new URLSearchParams());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api<{ data: Option[] }>('/reference/countries'),
      api<{ data: Array<{ tag: string; name: string }> }>('/reference/languages'),
      api<{ data: Option[] }>('/reference/platforms'),
      api<{ data: Niche[] }>('/reference/niches'),
    ])
      .then(([c, l, p, n]) => {
        setCountries(c.data);
        setLanguages(l.data);
        setPlatforms(p.data);
        setNiches(n.data);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [user]);

  async function search(params: URLSearchParams, page = 1) {
    params.set('page', String(page));
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ data: DiscoveryResult[]; meta: Meta }>(`/organizations/${orgId}/discovery/creators?${params}`);
      setResults(res.data);
      setMeta(res.meta);
      setQuery(params);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(e.currentTarget).entries()) if (String(v).trim() !== '') params.append(k, String(v));
    void search(params);
  }

  const multi = (name: string, label: string, options: Array<{ value: string; label: string }>) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} multiple className="input h-28">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
      <form onSubmit={onSubmit} className="card space-y-4 self-start" aria-label="Discovery filters">
        <h1 className="text-lg font-bold">Find creators</h1>
        <div>
          <label className="label" htmlFor="q">Keyword</label>
          <input id="q" name="q" className="input" placeholder="name, niche or expertise" />
        </div>
        {multi('nicheIds', 'Subject / expertise', niches.map((n) => ({ value: n.id, label: `${'— '.repeat(n.depth)}${n.name}` })))}
        {multi('audienceCountryCodes', 'Audience country', countries.map((c) => ({ value: c.code, label: c.name })))}
        <div>
          <label className="label" htmlFor="audienceMinSharePercent">Minimum audience share (%)</label>
          <input id="audienceMinSharePercent" name="audienceMinSharePercent" type="number" min={0} max={100} className="input" />
        </div>
        {multi('countryCodes', 'Creator based in', countries.map((c) => ({ value: c.code, label: c.name })))}
        {multi('languageTags', 'Speaks', languages.map((l) => ({ value: l.tag, label: l.name })))}
        {multi('platformCodes', 'Platform', platforms.map((p) => ({ value: p.code, label: p.name })))}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label" htmlFor="minFollowers">Min followers</label>
            <input id="minFollowers" name="minFollowers" type="number" min={0} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="maxFollowers">Max followers</label>
            <input id="maxFollowers" name="maxFollowers" type="number" min={0} className="input" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="includeMissingMetrics" value="true" /> Include creators with unknown metrics
        </label>
        <div>
          <label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" className="input" defaultValue="relevance">
            <option value="relevance">Relevance</option>
            <option value="followers">Followers</option>
            <option value="avg_views">Average views</option>
            <option value="engagement">Engagement</option>
            <option value="recently_updated">Recently updated</option>
          </select>
        </div>
        <button className="btn w-full" disabled={busy}>{busy ? 'Searching…' : 'Search'}</button>
      </form>

      <section aria-live="polite" aria-busy={busy}>
        {error && <Alert>{error}</Alert>}
        {meta && <p className="mb-3 text-sm text-muted">{meta.total} creators · {meta.semantics}</p>}
        {results && !results.length && <div className="card text-muted">No creators match these filters.</div>}
        <ul className="space-y-4">
          {results?.map((r) => (
            <li key={r.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{r.displayName}</h2>
                  <p className="text-sm text-muted">{r.headline ?? ''} · Based in {r.countryCode} · {r.niches.join(', ')}</p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                <div><dt className="text-muted">Channel</dt><dd>{r.primaryChannel.platformCode} {r.primaryChannel.handle}</dd></div>
                <div><dt className="text-muted">Followers</dt><dd>{fmt(r.primaryChannel.followers)}</dd></div>
                <div><dt className="text-muted">Avg views</dt><dd>{fmt(r.primaryChannel.avgViews)}</dd></div>
                <div><dt className="text-muted">Engagement</dt><dd>{r.primaryChannel.engagement ? `${r.primaryChannel.engagement.value}% (${r.primaryChannel.engagement.metric.replaceAll('_', ' ')})` : 'unknown'}</dd></div>
              </dl>
              <p className="mt-2 text-xs text-muted">
                Metrics: {r.primaryChannel.metricsVerificationStatus?.replace('_', ' ') ?? 'none'}
                {r.primaryChannel.metricsCollectedAt && `, collected ${new Date(r.primaryChannel.metricsCollectedAt).toLocaleDateString()}`}
              </p>
              {r.matchedOn.length > 0 && <p className="mt-2 text-xs text-link">Matched on: {r.matchedOn.join(' · ')}</p>}
            </li>
          ))}
        </ul>
        {meta && meta.totalPages > 1 && (
          <nav className="mt-6 flex items-center gap-3" aria-label="Pagination">
            <button className="btn-secondary" disabled={meta.page <= 1 || busy} onClick={() => search(new URLSearchParams(query), meta.page - 1)}>Previous</button>
            <span className="text-sm">Page {meta.page} of {meta.totalPages}</span>
            <button className="btn-secondary" disabled={meta.page >= meta.totalPages || busy} onClick={() => search(new URLSearchParams(query), meta.page + 1)}>Next</button>
          </nav>
        )}
      </section>
    </div>
  );
}
