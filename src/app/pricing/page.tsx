'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaCheck } from 'react-icons/fa';
import { useSubscription } from '@resume-builder/hooks/useSubscription';

const FREE = [
  '1 classic template + 2 more',
  'Up to 4 saved resumes',
  '10 AI suggestions per day',
  '3 skills & ATS analyses',
  'PDF export',
];
const PREMIUM = [
  'All premium templates',
  'Up to 4 saved resumes with history',
  '100 AI suggestions per day',
  'Unlimited skills & ATS analyses',
  'PDF export',
  'Priority access to new features',
];

export default function PricingPage() {
  const router = useRouter();
  const { isPremium, isAuthenticated } = useSubscription();

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <h1 className="mb-2 text-center text-4xl font-bold">Simple pricing</h1>
      <p className="mb-12 text-center text-gray-600">
        Start free. Upgrade when you want premium templates and unlimited analysis.
      </p>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="glass flex flex-col rounded-3xl p-8">
          <h2 className="text-xl font-semibold">Free</h2>
          <p className="my-3 text-4xl font-bold">$0</p>
          <ul className="mb-8 flex-1 space-y-3 text-sm text-gray-700">
            {FREE.map((f) => (
              <li key={f} className="flex gap-2">
                <FaCheck className="mt-0.5 text-indigo-500" /> {f}
              </li>
            ))}
          </ul>
          <Link
            href={isAuthenticated ? '/resume-builder' : '/auth'}
            className="glass-btn-ghost rounded-xl py-3 text-center font-semibold"
          >
            {isAuthenticated ? 'Open builder' : 'Get started'}
          </Link>
        </div>
        <div className="glass-dark relative flex flex-col rounded-3xl p-8">
          <span className="absolute right-6 top-6 rounded-full bg-white/25 px-3 py-1 text-xs font-semibold">
            Most popular
          </span>
          <h2 className="text-xl font-semibold">Premium</h2>
          <p className="my-3 text-4xl font-bold">
            $9<span className="text-base font-normal opacity-80">/month</span>
          </p>
          <ul className="mb-8 flex-1 space-y-3 text-sm">
            {PREMIUM.map((f) => (
              <li key={f} className="flex gap-2">
                <FaCheck className="mt-0.5" /> {f}
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={isPremium}
            onClick={() => router.push('/checkout')}
            className="rounded-xl bg-white py-3 font-semibold text-indigo-700 shadow-lg transition hover:bg-indigo-50 disabled:opacity-70"
          >
            {isPremium ? 'You are subscribed' : 'Upgrade to Premium'}
          </button>
        </div>
      </div>
    </div>
  );
}
