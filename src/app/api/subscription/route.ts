import { NextRequest, NextResponse } from 'next/server';
import { dbOperations } from '@resume-builder/lib/db';
import { requireAuth } from '@resume-builder/lib/api-auth';
import { createErrorResponse } from '@resume-builder/lib/api-utils';

const handleError = (err: unknown) => {
  if (err instanceof NextResponse) return err;
  console.error('[api/subscription] failed:', err);
  return createErrorResponse(
    err instanceof Error ? err.message : 'Internal server error',
    500,
  );
};

/** Current plan, usage and limits for the dashboard. */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireAuth(req, 'You must be signed in.');
    const [subscription, aiUsage, analysisUsage, resumeCount] =
      await Promise.all([
        dbOperations.getSubscription(userId),
        dbOperations.getAISuggestionUsage(userId),
        dbOperations.getAnalysisUsage(userId),
        dbOperations.getCountActiveResumes(userId),
      ]);
    const premium = subscription.plan === 'premium';
    return NextResponse.json({
      subscription,
      usage: {
        aiSuggestions: {
          used: aiUsage,
          limit: premium
            ? dbOperations.maxPremiumAISuggestionUsage
            : dbOperations.maxAISuggestionUsage,
        },
        analyses: {
          used: analysisUsage,
          limit: premium ? null : dbOperations.maxFreeAnalysis,
        },
        resumes: { used: resumeCount, limit: 4 },
      },
    });
  } catch (err) {
    return handleError(err);
  }
}

/** Demo checkout: completing it subscribes the user to Premium. */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await requireAuth(req, 'You must be signed in.');
    const subscription = await dbOperations.subscribePremium(userId);
    return NextResponse.json({ subscription });
  } catch (err) {
    return handleError(err);
  }
}

/** Cancels renewal; Premium stays active until the period ends. */
export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await requireAuth(req, 'You must be signed in.');
    const subscription = await dbOperations.cancelSubscription(userId);
    return NextResponse.json({ subscription });
  } catch (err) {
    return handleError(err);
  }
}
