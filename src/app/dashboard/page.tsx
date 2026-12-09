'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSubscription } from '@resume-builder/hooks/useSubscription';

const fmt = (t: number | null) => (t ? new Date(t).toLocaleDateString() : '—');

const Meter = ({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number | null;
}) => {
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 8;
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-gray-800">{label}</span>
        <span className="text-gray-600">
          {used} / {limit ?? '∞'}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/60">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const { subscription, usage, loading, isPremium, refresh } = useSubscription();
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!confirm('Cancel renewal? Premium stays active until the period ends.')) return;
    setBusy(true);
    await fetch('/api/subscription', { method: 'DELETE' });
    await refresh();
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-1 text-3xl font-bold">Dashboard</h1>
      <p className="mb-8 text-gray-600">
        {session?.user?.name || session?.user?.email}
      </p>

      {loading || !subscription || !usage ? (
        <div className="glass rounded-2xl p-8 text-gray-600">Loading…</div>
      ) : (
        <>
          <div
            className={`${isPremium ? 'glass-dark' : 'glass-strong'} mb-8 flex flex-col gap-4 rounded-3xl p-8 sm:flex-row sm:items-center sm:justify-between`}
          >
            <div>
              <p className="text-sm uppercase tracking-wide opacity-80">Current plan</p>
              <h2 className="text-3xl font-bold">
                {isPremium ? 'Premium' : 'Free'}
              </h2>
              {isPremium ? (
                <p className="mt-1 text-sm opacity-90">
                  {subscription.status === 'cancelled'
                    ? `Cancelled — access until ${fmt(subscription.renewsAt)}`
                    : `Active · renews ${fmt(subscription.renewsAt)} · since ${fmt(subscription.startedAt)}`}
                </p>
              ) : (
                <p className="mt-1 text-sm text-gray-600">
                  Upgrade for premium templates and higher limits.
                </p>
              )}
            </div>
            {!isPremium || subscription.status === 'cancelled' ? (
              <Link
                href="/checkout"
                className={`${isPremium ? 'bg-white text-indigo-700' : 'glass-btn'} rounded-xl px-6 py-3 text-center font-semibold`}
              >
                {isPremium ? 'Resubscribe' : 'Upgrade to Premium'}
              </Link>
            ) : (
              <button
                onClick={cancel}
                disabled={busy}
                className="rounded-xl bg-white/20 px-6 py-3 font-semibold ring-1 ring-white/50 hover:bg-white/30 disabled:opacity-60"
              >
                Cancel subscription
              </button>
            )}
          </div>

          <h3 className="mb-3 text-lg font-semibold">Usage</h3>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <Meter label="AI suggestions (24h)" used={usage.aiSuggestions.used} limit={usage.aiSuggestions.limit} />
            <Meter label="Skills analyses" used={usage.analyses.used} limit={usage.analyses.limit} />
            <Meter label="Saved resumes" used={usage.resumes.used} limit={usage.resumes.limit} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['/resume-builder', 'Open builder'],
              ['/templates', 'Browse templates'],
              ['/analyzer', 'Analyse my resume'],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="glass-btn-ghost rounded-xl py-3 text-center font-semibold">
                {label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
