'use client';
import { useState } from 'react';
import { SITE_NAME } from '@resume-builder/config/site';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaCheckCircle } from 'react-icons/fa';
import { useSubscription } from '@resume-builder/hooks/useSubscription';

export default function CheckoutPage() {
  const router = useRouter();
  const { subscription, isPremium, loading, refresh } = useSubscription();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/subscription', { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Checkout failed. Please try again.');
      }
      await refresh();
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done || (!loading && isPremium && !submitting)) {
    return (
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="glass-strong rounded-3xl p-10 text-center">
          <FaCheckCircle className="mx-auto mb-4 text-6xl text-emerald-500" />
          <h1 className="mb-2 text-2xl font-bold">
            {done ? "You're subscribed!" : 'You already have Premium'}
          </h1>
          <p className="mb-6 text-gray-600">
            Premium templates, 100 AI suggestions a day and unlimited analysis
            are now unlocked.
            {subscription?.renewsAt
              ? ` Renews on ${new Date(subscription.renewsAt).toLocaleDateString()}.`
              : ''}
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="glass-btn w-full rounded-xl py-3 font-semibold"
          >
            Go to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="glass-strong rounded-3xl p-8">
        <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
        <div className="glass mb-6 rounded-2xl p-5">
          <div className="flex justify-between">
            <span className="font-medium">{SITE_NAME} Premium</span>
            <span className="font-semibold">$9.00</span>
          </div>
          <p className="mt-1 text-sm text-gray-600">Billed monthly · cancel anytime</p>
          <hr className="my-4 border-white/60" />
          <div className="flex justify-between text-lg font-bold">
            <span>Total today</span>
            <span>$9.00</span>
          </div>
        </div>
        <p className="mb-4 rounded-lg bg-amber-100/70 p-3 text-xs text-amber-800">
          Demo checkout: no card is needed and no money is charged. Completing
          it simply activates Premium on your account.
        </p>
        {error ? (
          <p className="mb-4 rounded-lg bg-red-100/80 p-3 text-sm text-red-700">{error}</p>
        ) : null}
        <button
          onClick={handleCheckout}
          disabled={submitting || loading}
          className="glass-btn w-full rounded-xl py-3 text-lg font-semibold"
        >
          {submitting ? 'Processing…' : 'Complete checkout'}
        </button>
        <Link href="/pricing" className="mt-4 block text-center text-sm text-gray-600 hover:underline">
          Back to pricing
        </Link>
      </div>
    </div>
  );
}
