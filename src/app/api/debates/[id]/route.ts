import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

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

    // Verify debate belongs to user
    if (debate.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ debate });
  } catch (error) {
    console.error('Failed to fetch debate details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
