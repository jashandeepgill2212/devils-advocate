import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';
import { generateOpponentResponse } from '@/lib/ai/service';

export async function POST(req: Request) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { topic, userPosition, customPositionText, mode, difficulty, length } = await req.json();

    if (!topic || !userPosition || !mode || !difficulty) {
      return NextResponse.json({ error: 'Missing debate configuration' }, { status: 400 });
    }

    // Create the debate
    const debate = await prisma.debate.create({
      data: {
        userId: user.id,
        topic,
        userPosition,
        customPositionText,
        mode,
        difficulty,
        status: 'IN_PROGRESS',
        overallScore: 0,
      },
    });

    // Generate AI's opening statement
    // We pass an empty rounds array representing the beginning
    const aiResponse = await generateOpponentResponse({
      topic,
      userPosition,
      customPositionText,
      mode,
      difficulty,
      rounds: [],
    });

    // Create the initial AI opening round
    const initialRound = await prisma.debateRound.create({
      data: {
        debateId: debate.id,
        roundNumber: 1,
        speaker: 'AI',
        content: aiResponse,
      },
    });

    return NextResponse.json({
      debate,
      initialRound,
    });
  } catch (error) {
    console.error('Failed to create debate:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode');
    const difficulty = searchParams.get('difficulty');
    const status = searchParams.get('status');

    // Build filter query
    const where: any = { userId: user.id };
    if (mode) where.mode = mode;
    if (difficulty) where.difficulty = difficulty;
    if (status) where.status = status;

    const debates = await prisma.debate.findMany({
      where,
      orderBy: { startedAt: 'desc' },
      include: {
        _count: {
          select: { rounds: true }
        }
      }
    });

    return NextResponse.json({ debates });
  } catch (error) {
    console.error('Failed to fetch debates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
