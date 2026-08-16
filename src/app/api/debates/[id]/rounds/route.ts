import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';
import { generateOpponentResponse, analyzeArgument, generateDebateJudgeReport } from '@/lib/ai/service';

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
    const { content } = await req.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'Argument content cannot be empty' }, { status: 400 });
    }

    // Retrieve debate
    const debate = await prisma.debate.findUnique({
      where: { id },
      include: {
        rounds: {
          orderBy: { roundNumber: 'asc' },
        }
      }
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate not found' }, { status: 404 });
    }

    if (debate.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (debate.status === 'COMPLETED') {
      return NextResponse.json({ error: 'Debate has already finished' }, { status: 400 });
    }

    // Calculate current round number
    const currentRoundsCount = debate.rounds.length;
    const nextRoundNumber = currentRoundsCount + 1;

    // Save user's argument
    const userRound = await prisma.debateRound.create({
      data: {
        debateId: id,
        roundNumber: nextRoundNumber,
        speaker: 'USER',
        content,
      }
    });

    // Determine target length: Quick (5), Standard (10), Deep (20), Unlimited (9999)
    let maxUserTurns = 10;
    if (debate.mode === 'Quick') maxUserTurns = 5;
    else if (debate.mode === 'Deep') maxUserTurns = 20;
    else if (debate.mode === 'Unlimited') maxUserTurns = 9999;

    const userTurnsSoFar = debate.rounds.filter(r => r.speaker === 'USER').length + 1;

    // Perform analysis on the user's latest argument
    // Create debate history string for AI analysis
    const historyText = debate.rounds.map(r => `${r.speaker}: ${r.content}`).join('\n') + `\nUSER: ${content}`;
    const analysisData = await analyzeArgument(content, historyText, debate.topic);

    // Save argument analysis
    const analysis = await prisma.argumentAnalysis.create({
      data: {
        roundId: userRound.id,
        claim: analysisData.claim,
        reasoning: analysisData.reasoning,
        claimsJson: analysisData.claimsJson,
        assumptionsJson: analysisData.assumptionsJson,
        strengthScore: analysisData.strengthScore,
        logicScore: analysisData.logicScore,
        evidenceScore: analysisData.evidenceScore,
        relevanceScore: analysisData.relevanceScore,
        consistencyScore: analysisData.consistencyScore,
        clarityScore: analysisData.clarityScore,
        persuasivenessScore: analysisData.persuasivenessScore,
      }
    });

    // Save fallacies if detected
    if (analysisData.fallacies && analysisData.fallacies.length > 0) {
      for (const f of analysisData.fallacies) {
        if (f.confidence >= 0.5) { // Threshold check
          await prisma.fallacy.create({
            data: {
              analysisId: analysis.id,
              type: f.type,
              confidence: f.confidence,
              explanation: f.explanation,
              howToImprove: f.howToImprove,
            }
          });
        }
      }
    }

    // Save evidence items if any
    if (analysisData.evidence && analysisData.evidence.length > 0) {
      for (const ev of analysisData.evidence) {
        await prisma.evidenceItem.create({
          data: {
            analysisId: analysis.id,
            source: ev.source,
            title: ev.title,
            url: ev.url,
            relevanceScore: ev.relevanceScore,
            category: ev.category,
            summary: ev.summary,
          }
        });
      }
    }

    // Connect user round to previous AI round
    const lastAIRound = debate.rounds.slice().reverse().find(r => r.speaker === 'AI');
    if (lastAIRound) {
      await prisma.argumentRelationship.create({
        data: {
          debateId: id,
          sourceRoundId: userRound.id,
          targetRoundId: lastAIRound.id,
          relationshipType: 'RESPONDS_TO',
        }
      });
    }

    let aiRound = null;
    let finalStatus = 'IN_PROGRESS';
    let debateResultScore = 0;

    // Check if the debate should complete
    if (userTurnsSoFar >= maxUserTurns) {
      finalStatus = 'COMPLETED';
    }

    if (finalStatus === 'IN_PROGRESS') {
      // Generate AI's response round
      const updatedRounds = [
        ...debate.rounds,
        { speaker: 'USER', content, roundNumber: nextRoundNumber }
      ];

      const aiResponseText = await generateOpponentResponse({
        topic: debate.topic,
        userPosition: debate.userPosition,
        customPositionText: debate.customPositionText || undefined,
        mode: debate.mode,
        difficulty: debate.difficulty,
        rounds: updatedRounds,
      });

      aiRound = await prisma.debateRound.create({
        data: {
          debateId: id,
          roundNumber: nextRoundNumber + 1,
          speaker: 'AI',
          content: aiResponseText,
        }
      });

      // Connect AI round to User round
      await prisma.argumentRelationship.create({
        data: {
          debateId: id,
          sourceRoundId: aiRound.id,
          targetRoundId: userRound.id,
          relationshipType: 'ATTACKS',
        }
      });
    } else {
      // Finish debate and trigger scoring
      const allRounds = [
        ...debate.rounds,
        { speaker: 'USER', content, roundNumber: nextRoundNumber }
      ];

      const judgeReport = await generateDebateJudgeReport({
        topic: debate.topic,
        userPosition: debate.userPosition,
        customPositionText: debate.customPositionText || undefined,
        mode: debate.mode,
        difficulty: debate.difficulty,
        rounds: allRounds,
      });

      debateResultScore = judgeReport.overallScore;

      // Update Debate
      await prisma.debate.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          overallScore: judgeReport.overallScore,
        }
      });

      // Save debate metrics
      const metricsToSave = [
        { metric: 'LOGIC', score: judgeReport.metrics.logic },
        { metric: 'EVIDENCE', score: judgeReport.metrics.evidence },
        { metric: 'CONSISTENCY', score: judgeReport.metrics.consistency },
        { metric: 'REBUTTALS', score: judgeReport.metrics.rebuttals },
        { metric: 'CLARITY', score: judgeReport.metrics.clarity },
        { metric: 'PERSUASIVENESS', score: judgeReport.metrics.persuasiveness },
      ];

      for (const m of metricsToSave) {
        await prisma.debateMetric.create({
          data: {
            debateId: id,
            metric: m.metric,
            score: m.score,
          }
        });
      }

      // Calculate and award user XP and level progress
      // Basic XP formula: 50 XP per debate + round multipliers + performance
      let xpEarned = 100; // Base completion XP
      xpEarned += userTurnsSoFar * 15; // Round factor
      if (judgeReport.overallScore >= 80) xpEarned += 50; // Performance bonus
      if (debate.difficulty === 'Nightmare') xpEarned += 150; // Difficulty multiplier
      if (debate.difficulty === 'Expert') xpEarned += 80;

      // Fetch user's current status
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (dbUser) {
        const newXp = dbUser.xp + xpEarned;
        
        // Progress level system:
        // Novice (0-100) -> Thinker (101-300) -> Reasoner (301-600) -> Debater (601-1000) 
        // -> Strategist (1001-1500) -> Critical Thinker (1501-2200) -> Master Debater (2201+)
        let newLevel = 'Novice';
        if (newXp > 2200) newLevel = 'Master Debater';
        else if (newXp > 1500) newLevel = 'Critical Thinker';
        else if (newXp > 1000) newLevel = 'Strategist';
        else if (newXp > 600) newLevel = 'Debater';
        else if (newXp > 300) newLevel = 'Reasoner';
        else if (newXp > 100) newLevel = 'Thinker';

        await prisma.user.update({
          where: { id: user.id },
          data: {
            xp: newXp,
            level: newLevel,
          }
        });

        // Check Achievements to unlock
        const currentAchievements = await prisma.userAchievement.findMany({
          where: { userId: user.id },
          include: { achievement: true }
        });

        const hasUnlocked = (id: string) => currentAchievements.some(a => a.achievementId === id);

        const checkAndUnlock = async (achId: string) => {
          if (!hasUnlocked(achId)) {
            await prisma.userAchievement.create({
              data: {
                userId: user.id,
                achievementId: achId,
              }
            });
          }
        };

        // 1. First Debate
        await checkAndUnlock('first_debate');

        // 2. Fallacy Hunter
        // Query to check if fallacies were found in this debate
        const debateRounds = await prisma.debateRound.findMany({
          where: { debateId: id, speaker: 'USER' },
          include: { analysis: { include: { fallacies: true } } }
        });
        const hasFallacies = debateRounds.some(r => r.analysis?.fallacies && r.analysis.fallacies.length > 0);
        if (!hasFallacies) {
          await checkAndUnlock('fallacy_hunter');
        }

        // 3. Perfect Rebuttal
        const hasPerfectLogicRound = debateRounds.some(r => r.analysis && r.analysis.logicScore >= 90);
        if (hasPerfectLogicRound) {
          await checkAndUnlock('perfect_rebuttal');
        }

        // 4. Evidence Master
        const totalEvidenceItems = debateRounds.reduce((acc, r) => acc + ((r.analysis as any)?.evidence?.length || 0), 0);
        if (totalEvidenceItems >= 3) {
          await checkAndUnlock('evidence_master');
        }

        // 5. Unshakable Position
        const averageConsistency = debateRounds.reduce((acc, r) => acc + (r.analysis?.consistencyScore || 0), 0) / (debateRounds.length || 1);
        if (userTurnsSoFar >= 5 && averageConsistency >= 85) {
          await checkAndUnlock('unshakable_position');
        }

        // 6. Nightmare Survivor
        if (debate.difficulty === 'Nightmare') {
          await checkAndUnlock('nightmare_survivor');
        }
      }
    }

    return NextResponse.json({
      userRound: {
        ...userRound,
        analysis: {
          ...analysis,
          fallacies: analysisData.fallacies,
          evidence: analysisData.evidence,
        }
      },
      aiRound,
      status: finalStatus,
      overallScore: debateResultScore,
    });

  } catch (error) {
    console.error('Failed to process debate round:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
