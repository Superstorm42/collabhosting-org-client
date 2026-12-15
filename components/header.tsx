'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session';

export function Header() {
  const { user, logout } = useSession();
  const router = useRouter();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Collabhosting for organizations, home">
          <Image src="/brand/horizontal-organization.svg" alt="" width={132} height={28} priority unoptimized style={{ height: 28, width: 'auto' }} />
          <span className="rounded-full bg-selected px-2.5 py-0.5 text-xs font-semibold text-link">Organizations</span>
        </Link>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">{user.displayName}</span>
            <button className="btn-secondary" onClick={async () => { await logout(); router.replace('/login'); }}>Sign out</button>
          </div>
        )}
      </nav>
    </header>
  );
}
