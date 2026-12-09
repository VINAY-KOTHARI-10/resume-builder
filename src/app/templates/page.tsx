'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaLock } from 'react-icons/fa';
import {
  resumeTemplates,
  themeColorsReadOnly,
  themeFontsReadOnly,
  TEMPLATE_STORAGE_KEY,
} from '@resume-builder/components/resume-builder/config/theme-config';
import { useSubscription } from '@resume-builder/hooks/useSubscription';

export default function TemplatesPage() {
  const router = useRouter();
  const { isPremium, isAuthenticated } = useSubscription();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(window.localStorage.getItem(TEMPLATE_STORAGE_KEY));
  }, []);

  const choose = (id: string, premium: boolean) => {
    if (premium && !isPremium) {
      router.push(isAuthenticated ? '/checkout' : '/auth?callbackUrl=/checkout');
      return;
    }
    window.localStorage.setItem(TEMPLATE_STORAGE_KEY, id);
    setSelected(id);
    router.push('/resume-builder');
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-2 text-center text-4xl font-bold">Template gallery</h1>
      <p className="mb-10 text-center text-gray-600">
        Three layouts (Classic, Modern, Minimal) in different colours and fonts.
        Premium templates unlock with a subscription.
      </p>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {resumeTemplates.map((t) => {
          const color = themeColorsReadOnly[t.color];
          const font = themeFontsReadOnly[t.font];
          const locked = t.premium && !isPremium;
          return (
            <div key={t.id} className="glass flex flex-col rounded-3xl p-5">
              <div
                className="relative mb-4 h-64 overflow-hidden rounded-2xl bg-white p-5 shadow-inner"
                style={{ fontFamily: `'${font}', serif` }}
              >
                <p className={`text-sm font-bold uppercase ${t.layout === 'classic' ? 'text-center' : 'text-left'}`} style={{ color }}>
                  Alex Morgan
                </p>
                <p className={`mb-2 text-[10px] text-gray-500 ${t.layout === 'classic' ? 'text-center' : 'text-left'}`}>
                  alex@email.com · linkedin.com/in/alex
                </p>
                {t.layout !== 'minimal' ? <hr style={{ borderColor: color, borderTopWidth: t.layout === 'modern' ? 2 : 1 }} /> : null}
                {['Experience', 'Education', 'Skills'].map((h) => (
                  <div key={h} className="mt-2">
                    <p className={`text-[11px] font-bold ${t.layout !== 'classic' ? 'uppercase tracking-wider' : ''}`} style={{ color }}>{h}</p>
                    {t.layout !== 'minimal' ? <hr className="mb-1" style={{ borderColor: color, borderTopWidth: t.layout === 'modern' ? 2 : 1 }} /> : <div className="mb-1" />}
                    <div className="h-1.5 w-11/12 rounded bg-gray-200" />
                    <div className="mt-1 h-1.5 w-9/12 rounded bg-gray-200" />
                  </div>
                ))}
                {locked ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[2px]">
                    <span className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                      <FaLock /> Premium
                    </span>
                  </div>
                ) : null}
              </div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">{t.name}</h2>
                {t.premium ? (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    Premium
                  </span>
                ) : null}
              </div>
              <p className="mb-4 flex-1 text-sm text-gray-600">{t.description}</p>
              <button
                onClick={() => choose(t.id, t.premium)}
                className="glass-btn rounded-xl py-2.5 font-semibold"
              >
                {locked ? 'Unlock with Premium' : selected === t.id ? 'Selected · Open builder' : 'Use template'}
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-10 text-center text-sm text-gray-600">
        Want everything? <Link href="/pricing" className="font-semibold underline">See pricing</Link>
      </p>
    </div>
  );
}
