import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';
import { generateSteelman } from '@/lib/ai/service';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const { userArgument } = await req.json();

    if (!userArgument || userArgument.trim().length === 0) {
      return NextResponse.json({ error: 'Argument text is required for steelman' }, { status: 400 });
    }

    const debate = await prisma.debate.findUnique({
      where: { id },
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate not found' }, { status: 404 });
    }

    if (debate.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const steelmanResult = await generateSteelman(userArgument, debate.topic);

    return NextResponse.json({ steelmanResult });
  } catch (error) {
    console.error('Steelman generation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
