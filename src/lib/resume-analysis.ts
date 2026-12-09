import type { ResumeOutput } from '@resume-builder/components/resume-builder/types/pdf-transform-schema';

export interface AtsCheck {
  id: string;
  label: string;
  passed: boolean;
  tip: string;
  weight: number;
}

/** Flattens the structured resume into plain text for analysis. */
export function resumeToText(r: ResumeOutput): string {
  const lines: string[] = [r.title];
  r.socialHandles?.forEach((h) => lines.push(`${h.label}: ${h.link}`));
  r.workExperience?.experience?.forEach((e) => {
    lines.push(`${e.jobTitle} at ${e.companyName} (${e.startDate} - ${e.endDate})`);
    e.description.forEach((d) => lines.push(`- ${d}`));
  });
  r.projects?.projects?.forEach((p) => {
    lines.push(`${p.projectTitle} ${p.organizationName}`);
    p.description.forEach((d) => lines.push(`- ${d}`));
  });
  r.education?.courses?.forEach((c) =>
    lines.push(`${c.courseName}, ${c.institutionName} ${c.scoreEarned} ${c.description}`),
  );
  r.activities?.activities?.forEach((a) => {
    lines.push(`${a.activityTitle} ${a.institutionName}`);
    a.descriptions.forEach((d) => lines.push(`- ${d}`));
  });
  r.skills?.skillSet?.forEach((s) =>
    lines.push(`${s.title}: ${s.skills.join(', ')}`),
  );
  r.achievements?.achievementList?.forEach((a) =>
    lines.push(`${a.awardName} ${a.institutionName} ${a.description}`),
  );
  return lines.filter((l) => l && l.trim()).join('\n');
}

export function getSkills(r: ResumeOutput): string[] {
  return (r.skills?.skillSet ?? []).flatMap((s) => s.skills).filter(Boolean);
}

/** Rule-based ATS checks (no AI needed). Returns checks and a 0-100 score. */
export function runAtsChecks(r: ResumeOutput): {
  checks: AtsCheck[];
  score: number;
} {
  const text = resumeToText(r);
  const bullets = [
    ...(r.workExperience?.experience ?? []).flatMap((e) => e.description),
    ...(r.projects?.projects ?? []).flatMap((p) => p.description),
  ].filter(Boolean);
  const skills = getSkills(r);
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const longBullets = bullets.filter((b) => b.split(/\s+/).length > 35).length;

  const checks: AtsCheck[] = [
    {
      id: 'contact',
      label: 'Contact details present',
      passed: hasEmail || (r.socialHandles?.length ?? 0) > 0,
      tip: 'Add an email address and a LinkedIn/GitHub link so recruiters can reach you.',
      weight: 15,
    },
    {
      id: 'experience',
      label: 'Work experience section filled',
      passed: (r.workExperience?.experience?.length ?? 0) > 0,
      tip: 'Add at least one role, internship, or relevant project experience.',
      weight: 20,
    },
    {
      id: 'education',
      label: 'Education section filled',
      passed: (r.education?.courses?.length ?? 0) > 0,
      tip: 'List your degree and institution; many ATS filters look for it.',
      weight: 10,
    },
    {
      id: 'skills',
      label: 'At least 8 skills listed',
      passed: skills.length >= 8,
      tip: 'List 8+ relevant hard skills (tools, languages, frameworks) as plain keywords.',
      weight: 20,
    },
    {
      id: 'bullets',
      label: 'Bullets are concise (under 35 words)',
      passed: bullets.length > 0 && longBullets === 0,
      tip: 'Shorten long bullets to one clear, action-led sentence each.',
      weight: 10,
    },
    {
      id: 'metrics',
      label: 'Achievements include numbers',
      passed: bullets.length > 0 && quantified / bullets.length >= 0.3,
      tip: 'Quantify results (%, $, users, time saved) in at least a third of your bullets.',
      weight: 15,
    },
    {
      id: 'length',
      label: 'Enough content (150+ words)',
      passed: text.split(/\s+/).length >= 150,
      tip: 'Your resume looks thin. Add detail on projects, impact, and skills.',
      weight: 10,
    },
  ];
  const score = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
  return { checks, score };
}
