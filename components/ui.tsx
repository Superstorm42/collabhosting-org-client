'use client';

export function Field(props: { label: string; id: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const { label, id, hint, ...rest } = props;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} className="input" aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Alert({ kind = 'error', children }: { kind?: 'error' | 'info' | 'success'; children: React.ReactNode }) {
  const styles = { error: 'border-error/40 bg-error-light text-error-dark', info: 'border-info/40 bg-info-light text-info-dark', success: 'border-success/40 bg-success-light text-success-dark' };
  return <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-md border p-3 text-sm ${styles[kind]}`}>{children}</div>;
}

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-16 max-w-md px-4">
      <div className="card">
        <h1 className="mb-6 text-2xl font-bold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export const Loading = () => <p className="p-8 text-muted" role="status">Loading…</p>;

export interface AuthAsideContent {
  eyebrow: string;
  title: string;
  lead: string;
  points: { title: string; body: string }[];
  stats?: { value: string; label: string }[];
  footnote?: string;
}

/** Two-column auth layout: why-join panel on the left, the form card on the right (stacked, form first, on small screens). */
export function AuthSplit({ title, subtitle, aside, children }: { title: string; subtitle?: string; aside: AuthAsideContent; children: React.ReactNode }) {
  return (
    <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[1.1fr_1fr] lg:items-stretch lg:gap-10">
      <aside className="relative order-2 overflow-hidden rounded-2xl bg-secondary p-8 text-white shadow-sm lg:order-1 lg:p-10">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
        <div className="relative flex h-full flex-col">
          <p className="text-xs font-semibold tracking-wider text-white/70 uppercase">{aside.eyebrow}</p>
          <h2 className="mt-3 text-2xl leading-tight font-bold sm:text-3xl">{aside.title}</h2>
          <p className="mt-3 text-sm leading-6 text-white/80">{aside.lead}</p>
          <ul className="mt-8 space-y-5">
            {aside.points.map((p) => (
              <li key={p.title} className="flex gap-3">
                <span aria-hidden className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" /></svg>
                </span>
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-sm leading-6 text-white/75">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
          {aside.stats && (
            <dl className={`mt-auto grid grid-cols-2 gap-3 pt-10 ${aside.stats.length > 2 ? 'sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4' : 'max-w-sm'}`}>
              {aside.stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
                  <dt className="mt-0.5 text-xs leading-4 text-white/70">{s.label}</dt>
                  <dd className="text-xl font-bold">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {aside.footnote && <p className="mt-6 text-xs text-white/60">{aside.footnote}</p>}
        </div>
      </aside>
      <div className="order-1 flex lg:order-2">
        <div className="card w-full self-center p-8 sm:p-10">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
