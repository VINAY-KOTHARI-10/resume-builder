'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useResumeStore } from '@resume-builder/components/resume-builder/store/resumeStore';

interface Check { id: string; label: string; passed: boolean; tip: string }
interface Result {
  atsScore: number;
  checks: Check[];
  skills: string[];
  ai: {
    summary: string;
    strengths: string[];
    missingKeywords: string[];
    suggestions: string[];
    jobMatchScore: number | null;
  } | null;
  aiError: string | null;
  usage: { used: number; limit: number | null };
}

const scoreColor = (n: number) =>
  n >= 75 ? 'text-emerald-600' : n >= 50 ? 'text-amber-600' : 'text-red-600';

export default function AnalyzerPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsUpgrade, setNeedsUpgrade] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const analyse = async () => {
    setLoading(true);
    setError('');
    setNeedsUpgrade(false);
    try {
      const resume = useResumeStore.getState().getSnapshot().data;
      const res = await fetch('/api/skills-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNeedsUpgrade(res.status === 402);
        throw new Error(data.error || 'Analysis failed');
      }
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-bold">Skills &amp; ATS analysis</h1>
      <p className="mb-8 text-gray-600">
        Analyses the resume you are currently editing. Paste a job description
        to see how well you match it.
      </p>

      <div className="glass-strong mb-8 rounded-3xl p-6">
        <label className="mb-2 block text-sm font-medium">
          Job description (optional)
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={6}
          placeholder="Paste the job posting here…"
          className="mb-4 w-full rounded-xl border border-white/70 bg-white/60 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={analyse} disabled={loading} className="glass-btn rounded-xl px-6 py-3 font-semibold">
            {loading ? 'Analysing…' : 'Analyse my resume'}
          </button>
          <Link href="/resume-builder" className="text-sm text-gray-600 underline">
            Edit resume
          </Link>
          {result?.usage ? (
            <span className="text-sm text-gray-600">
              Analyses used: {result.usage.used}/{result.usage.limit ?? '∞'}
            </span>
          ) : null}
        </div>
        {error ? (
          <p className="mt-4 rounded-lg bg-red-100/80 p-3 text-sm text-red-700">
            {error}{' '}
            {needsUpgrade ? (
              <Link href="/pricing" className="font-semibold underline">
                See Premium
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>

      {result ? (
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="glass rounded-3xl p-6 text-center">
              <p className="text-sm text-gray-600">ATS score</p>
              <p className={`text-6xl font-bold ${scoreColor(result.atsScore)}`}>{result.atsScore}</p>
              <p className="text-xs text-gray-500">out of 100</p>
            </div>
            <div className="glass rounded-3xl p-6 text-center">
              <p className="text-sm text-gray-600">Job match</p>
              {result.ai?.jobMatchScore != null ? (
                <p className={`text-6xl font-bold ${scoreColor(result.ai.jobMatchScore)}`}>{result.ai.jobMatchScore}</p>
              ) : (
                <p className="py-4 text-gray-500">Add a job description to see a match score.</p>
              )}
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <h2 className="mb-4 text-lg font-semibold">ATS checks</h2>
            <ul className="space-y-3">
              {result.checks.map((c) => (
                <li key={c.id} className="flex gap-3 text-sm">
                  {c.passed ? (
                    <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-500" />
                  ) : (
                    <FaTimesCircle className="mt-0.5 shrink-0 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium">{c.label}</p>
                    {!c.passed ? <p className="text-gray-600">{c.tip}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {result.ai ? (
            <div className="glass rounded-3xl p-6">
              <h2 className="mb-2 text-lg font-semibold">Skills analysis</h2>
              <p className="mb-4 text-sm text-gray-700">{result.ai.summary}</p>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-emerald-700">Strengths</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.ai.strengths.map((s) => (
                      <span key={s} className="rounded-full bg-emerald-100/80 px-3 py-1 text-xs">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-red-700">Missing keywords</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.ai.missingKeywords.map((s) => (
                      <span key={s} className="rounded-full bg-red-100/80 px-3 py-1 text-xs">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
              <h3 className="mb-2 mt-5 text-sm font-semibold">Suggestions</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                {result.ai.suggestions.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          ) : (
            <p className="glass rounded-2xl p-4 text-sm text-amber-800">
              AI skills analysis is unavailable right now ({result.aiError}). The
              ATS checks above still apply and were not counted against your limit.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
