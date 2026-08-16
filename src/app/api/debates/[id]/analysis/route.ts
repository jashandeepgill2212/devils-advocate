import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';
import { generateDebateJudgeReport } from '@/lib/ai/service';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const debate = await prisma.debate.findUnique({
      where: { id },
      include: {
        rounds: {
          orderBy: { roundNumber: 'asc' },
          include: {
            analysis: {
              include: {
                fallacies: true,
                evidence: true,
              }
            }
          }
        },
      },
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate not found' }, { status: 404 });
    }

    if (debate.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Call judge report generation
    const judgeReport = await generateDebateJudgeReport({
      topic: debate.topic,
      userPosition: debate.userPosition,
      customPositionText: debate.customPositionText || undefined,
      mode: debate.mode,
      difficulty: debate.difficulty,
      rounds: debate.rounds.map(r => ({
        speaker: r.speaker,
        content: r.content,
        roundNumber: r.roundNumber
      })),
    });

    return NextResponse.json({ judgeReport });
  } catch (error) {
    console.error('Failed to get debate analysis:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
