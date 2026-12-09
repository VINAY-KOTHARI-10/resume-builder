import Groq from 'groq-sdk';
import { GROQ_MODEL } from './groq';

export interface SkillsAnalysis {
  summary: string;
  strengths: string[];
  missingKeywords: string[];
  suggestions: string[];
  jobMatchScore: number | null;
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM = `You are an ATS and career coach. Analyse the resume's skills.
Return one JSON object only:
{"summary":"1-2 sentences","strengths":["3-5 strongest skills/areas"],"missingKeywords":["up to 8 skills/keywords missing"],"suggestions":["3-5 specific improvements"],"jobMatchScore":0-100 or null}
If a job description is given, missingKeywords and jobMatchScore compare against it; otherwise use common expectations for the candidate's apparent role and set jobMatchScore to null.`;

export async function analyzeSkillsWithGroq(
  resumeText: string,
  jobDescription?: string,
): Promise<SkillsAnalysis> {
  const completion = await groq.chat.completions.create({
    model: GROQ_MODEL,
    reasoning_effort: 'low',
    temperature: 0.3,
    max_completion_tokens: 3000,
    stream: false,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: `RESUME:\n${resumeText.slice(0, 8000)}\n\nJOB DESCRIPTION:\n${
          jobDescription?.trim().slice(0, 4000) || '(none)'
        }`,
      },
    ],
  });
  const raw = completion.choices?.[0]?.message?.content ?? '';
  const p = JSON.parse(raw.replace(/```json\n?|```\n?/g, '').trim()) as Record<
    string,
    unknown
  >;
  const list = (v: unknown, max: number) =>
    Array.isArray(v)
      ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, max)
      : [];
  const score = Number(p.jobMatchScore);
  return {
    summary: String(p.summary ?? '').trim(),
    strengths: list(p.strengths, 5),
    missingKeywords: list(p.missingKeywords, 8),
    suggestions: list(p.suggestions, 5),
    jobMatchScore:
      p.jobMatchScore == null || Number.isNaN(score)
        ? null
        : Math.max(0, Math.min(100, Math.round(score))),
  };
}
