import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user details with achievement connections
    const userDetails = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        achievements: {
          include: {
            achievement: true
          }
        },
        debates: {
          where: { status: 'COMPLETED' },
          include: {
            metrics: true,
            rounds: {
              include: {
                analysis: {
                  include: {
                    fallacies: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!userDetails) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch all achievements to show locked ones
    const allAchievements = await prisma.achievement.findMany();

    // Calculate statistics
    const completedCount = userDetails.debates.length;
    let totalScoreSum = 0;
    let logicSum = 0;
    let evidenceSum = 0;
    let relevanceSum = 0;
    let consistencySum = 0;
    let claritySum = 0;
    let persuasivenessSum = 0;

    const fallacyCounts: Record<string, number> = {};

    userDetails.debates.forEach(d => {
      totalScoreSum += d.overallScore;
      
      // Parse metrics
      d.metrics.forEach(m => {
        const score = m.score;
        if (m.metric === 'LOGIC') logicSum += score;
        else if (m.metric === 'EVIDENCE') evidenceSum += score;
        else if (m.metric === 'RELEVANCE') relevanceSum += score;
        else if (m.metric === 'CONSISTENCY') consistencySum += score;
        else if (m.metric === 'CLARITY') claritySum += score;
        else if (m.metric === 'PERSUASIVENESS') persuasivenessSum += score;
      });

      // Parse fallacies
      d.rounds.forEach(r => {
        if (r.analysis?.fallacies) {
          r.analysis.fallacies.forEach(f => {
            fallacyCounts[f.type] = (fallacyCounts[f.type] || 0) + 1;
          });
        }
      });
    });

    const averageScore = completedCount > 0 ? Math.round(totalScoreSum / completedCount) : 0;
    const avgLogic = completedCount > 0 ? Math.round(logicSum / completedCount) : 0;
    const avgEvidence = completedCount > 0 ? Math.round(evidenceSum / completedCount) : 0;
    const avgRelevance = completedCount > 0 ? Math.round(relevanceSum / completedCount) : 0;
    const avgConsistency = completedCount > 0 ? Math.round(consistencySum / completedCount) : 0;
    const avgClarity = completedCount > 0 ? Math.round(claritySum / completedCount) : 0;
    const avgPersuasiveness = completedCount > 0 ? Math.round(persuasivenessSum / completedCount) : 0;

    // Map achievements to include status (earned or locked)
    const achievementsWithStatus = allAchievements.map(ach => {
      const earned = userDetails.achievements.find(ua => ua.achievementId === ach.id);
      return {
        ...ach,
        earned: !!earned,
        earnedAt: earned ? earned.earnedAt : null
      };
    });

    return NextResponse.json({
      progress: {
        name: userDetails.name,
        email: userDetails.email,
        level: userDetails.level,
        xp: userDetails.xp,
        debatesCompleted: completedCount,
        averageScore,
        metrics: {
          logic: avgLogic,
          evidence: avgEvidence,
          relevance: avgRelevance,
          consistency: avgConsistency,
          clarity: avgClarity,
          persuasiveness: avgPersuasiveness
        },
        fallacies: Object.entries(fallacyCounts).map(([type, count]) => ({ type, count })),
        achievements: achievementsWithStatus
      }
    });

  } catch (error) {
    console.error('Failed to fetch user progress:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
