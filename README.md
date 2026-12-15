# collabhosting-org

Organization app (org.collabhosting.com). Next.js (App Router) + TypeScript + Tailwind CSS, Node.js 22.

Independent repository: it owns its UI, API client (`lib/api.ts`) and DTO types and talks to
`collabhosting-server` only over HTTP. It builds without the backend running.

## Local development

```bash
npm ci
cp .env.example .env.local
npm run dev        # http://localhost:3002
```

Start the API (`collabhosting-server`, `npm run dev`) and make sure `http://localhost:3002` is in its
`CORS_ORIGINS`.

## Scripts

`npm run build` · `npm start` · `npm run lint` · `npm run typecheck`

## Deploy (Vercel)

Import this repository on Vercel, framework preset **Next.js**, set `NEXT_PUBLIC_API_URL=https://api.collabhosting.com/api/v1`,
and assign the domain. No other repository is needed at build time.

This app is private: every response carries `X-Robots-Tag: noindex` and `robots.txt` disallows crawling.
