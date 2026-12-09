'use client';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export interface SubscriptionInfo {
  plan: 'free' | 'premium';
  status: 'active' | 'cancelled';
  startedAt: number | null;
  renewsAt: number | null;
  cancelledAt: number | null;
}

export interface UsageInfo {
  aiSuggestions: { used: number; limit: number };
  analyses: { used: number; limit: number | null };
  resumes: { used: number; limit: number };
}

export function useSubscription() {
  const { status } = useSession();
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/subscription', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setSubscription(data.subscription);
        setUsage(data.usage);
      } else {
        setSubscription(null);
        setUsage(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') void refresh();
    else if (status === 'unauthenticated') setLoading(false);
  }, [status, refresh]);

  return {
    subscription,
    usage,
    loading: loading || status === 'loading',
    isPremium: subscription?.plan === 'premium',
    isAuthenticated: status === 'authenticated',
    refresh,
  };
}
