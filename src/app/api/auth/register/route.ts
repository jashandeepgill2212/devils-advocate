import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';

const DEFAULT_ACHIEVEMENTS = [
  { id: 'first_debate', name: 'First Debate', description: 'Complete your first reasoning challenge.', icon: 'Award' },
  { id: 'fallacy_hunter', name: 'Fallacy Hunter', description: 'Complete a debate with zero logical fallacies.', icon: 'Search' },
  { id: 'counterattack', name: 'Counterattack', description: 'Acknowledge an objection and pivot with a stronger counter-argument.', icon: 'Swords' },
  { id: 'evidence_master', name: 'Evidence Master', description: 'Provide strong evidence for multiple claims in a debate.', icon: 'FileText' },
  { id: 'perfect_rebuttal', name: 'Perfect Rebuttal', description: 'Achieve a logic score of 90+ on a single round.', icon: 'Target' },
  { id: 'unshakable_position', name: 'Unshakable Position', description: 'Maintain high consistency throughout a 10+ round debate.', icon: 'Shield' },
  { id: 'steelman_expert', name: 'Steelman Expert', description: 'Use the Steelman My Argument feature to improve your reasoning.', icon: 'Lightbulb' },
  { id: 'nightmare_survivor', name: 'Nightmare Survivor', description: 'Complete a debate on Nightmare difficulty.', icon: 'Flame' },
];

async function ensureAchievements() {
  try {
    const count = await prisma.achievement.count();
    if (count === 0) {
      for (const ach of DEFAULT_ACHIEVEMENTS) {
        await prisma.achievement.create({
          data: ach
        });
      }
    }
  } catch (e) {
    console.error('Failed to seed achievements:', e);
  }
}

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    await ensureAchievements();

    // Hash the password
    const passwordHash = await hashPassword(password);

    // Create the user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        level: 'Novice',
        xp: 0,
      },
    });

    // Generate JWT token
    const token = signToken({ userId: user.id, email: user.email, name: user.name });

    // Set cookie response
    const response = NextResponse.json({
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        level: user.level,
        xp: user.xp,
      },
    });

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
