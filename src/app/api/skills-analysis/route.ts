import { NextRequest, NextResponse } from 'next/server';
import { dbOperations } from '@resume-builder/lib/db';
import { requireAuth } from '@resume-builder/lib/api-auth';
import { createErrorResponse } from '@resume-builder/lib/api-utils';
import { withTimeout } from '@resume-builder/utils/withTimeout';
import {
  getSkills,
  resumeToText,
  runAtsChecks,
} from '@resume-builder/lib/resume-analysis';
import { analyzeSkillsWithGroq } from '@resume-builder/llms/groq/analyze';
import type { ResumeOutput } from '@resume-builder/components/resume-builder/types/pdf-transform-schema';

const TIMEOUT_MS = 45_000;

export async function POST(req: NextRequest) {
  try {
    const { userId } = await requireAuth(
      req,
      'You must be signed in to analyse your resume.',
    );

    const subscription = await dbOperations.getSubscription(userId);
    const premium = subscription.plan === 'premium';
    const used = await dbOperations.getAnalysisUsage(userId);
    if (!premium && used >= dbOperations.maxFreeAnalysis) {
      return createErrorResponse(
        `Free plan includes ${dbOperations.maxFreeAnalysis} analyses. Upgrade to Premium for unlimited analysis.`,
        402,
      );
    }

    const body = (await req.json()) as {
      resume?: ResumeOutput;
      jobDescription?: string;
    };
    if (!body.resume || typeof body.resume !== 'object') {
      return createErrorResponse('Missing resume data.', 400);
    }

    const { checks, score } = runAtsChecks(body.resume);
    const text = resumeToText(body.resume);
    if (text.split(/\s+/).length < 20) {
      return createErrorResponse(
        'Your resume is nearly empty. Add some content first.',
        400,
      );
    }

    let ai = null;
    let aiError: string | null = null;
    try {
      ai = await withTimeout(
        analyzeSkillsWithGroq(text, body.jobDescription),
        TIMEOUT_MS,
      );
    } catch (e) {
      aiError = e instanceof Error ? e.message : 'AI analysis failed';
    }

    if (ai) await dbOperations.incrementAnalysisUsage(userId);

    return NextResponse.json({
      atsScore: score,
      checks,
      skills: getSkills(body.resume),
      ai,
      aiError,
      usage: {
        used: ai ? used + 1 : used,
        limit: premium ? null : dbOperations.maxFreeAnalysis,
      },
    });
  } catch (err) {
    if (err instanceof NextResponse) return err;
    return createErrorResponse(
      err instanceof Error ? err.message : 'Internal server error',
      500,
    );
  }
}
