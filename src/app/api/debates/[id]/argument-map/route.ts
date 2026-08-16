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
        relationships: true,
      },
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate not found' }, { status: 404 });
    }

    if (debate.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const nodes: any[] = [];
    const edges: any[] = [];

    // 1. Root Node - Main Claim
    nodes.push({
      id: 'root',
      type: 'mainClaim',
      data: {
        label: debate.topic,
        positionText: debate.userPosition,
        customText: debate.customPositionText,
      },
      position: { x: 0, y: 0 },
    });

    let lastUserNodeId = 'root';
    let lastAINodeId = 'root';

    for (const round of debate.rounds) {
      const nodeId = `round_${round.id}`;
      const isUser = round.speaker === 'USER';
      const roundY = round.roundNumber * 250;

      // 2. Add Round Node
      nodes.push({
        id: nodeId,
        type: isUser ? 'userRound' : 'aiRound',
        data: {
          label: round.content.substring(0, 180) + (round.content.length > 180 ? '...' : ''),
          roundNumber: round.roundNumber,
          fullText: round.content,
          strengthScore: round.analysis?.strengthScore,
        },
        position: { x: isUser ? -250 : 250, y: roundY },
      });

      // 3. Add Edges based on Relationships or sequential Flow
      if (isUser) {
        // User responds to the last AI argument (or root if round 2)
        const sourceId = nodeId;
        const targetId = lastAINodeId;
        edges.push({
          id: `edge_${sourceId}_to_${targetId}`,
          source: sourceId,
          target: targetId,
          type: 'responds',
          animated: true,
          label: 'rebuts',
          style: { stroke: '#ff3b30' },
        });
        lastUserNodeId = nodeId;

        // Sub-elements from Analysis
        if (round.analysis) {
          const analysis = round.analysis;
          
          // Add Assumptions Nodes
          try {
            const assumptions = JSON.parse(analysis.assumptionsJson || '[]');
            assumptions.forEach((ass: string, idx: number) => {
              const assId = `ass_${round.id}_${idx}`;
              nodes.push({
                id: assId,
                type: 'assumption',
                data: { label: ass },
                position: { x: -500, y: roundY + (idx * 60) },
              });
              edges.push({
                id: `edge_${nodeId}_dep_${assId}`,
                source: nodeId,
                target: assId,
                type: 'depends',
                label: 'depends on',
                style: { stroke: '#a8a8b3', strokeDasharray: '5,5' },
              });
            });
          } catch (e) {
            console.error('Failed to parse assumptions json', e);
          }

          // Add Fallacies Nodes
          if (analysis.fallacies && analysis.fallacies.length > 0) {
            analysis.fallacies.forEach((fal, idx) => {
              const falId = `fal_${round.id}_${idx}`;
              nodes.push({
                id: falId,
                type: 'fallacy',
                data: {
                  label: `${fal.type}: ${fal.explanation.substring(0, 80)}...`,
                  type: fal.type,
                  explanation: fal.explanation,
                  howToImprove: fal.howToImprove,
                },
                position: { x: -480, y: roundY - 60 - (idx * 60) },
              });
              edges.push({
                id: `edge_${falId}_att_${nodeId}`,
                source: falId,
                target: nodeId,
                type: 'attacks',
                label: 'weakness',
                style: { stroke: '#ff453a' },
              });
            });
          }

          // Add Evidence Nodes
          if (analysis.evidence && analysis.evidence.length > 0) {
            analysis.evidence.forEach((ev, idx) => {
              const evId = `ev_${round.id}_${idx}`;
              nodes.push({
                id: evId,
                type: 'evidence',
                data: {
                  label: `[${ev.category}] ${ev.source}: ${ev.title.substring(0, 50)}...`,
                  category: ev.category,
                  source: ev.source,
                },
                position: { x: -100, y: roundY + 80 + (idx * 60) },
              });
              edges.push({
                id: `edge_${evId}_sup_${nodeId}`,
                source: evId,
                target: nodeId,
                type: 'supports',
                label: 'supports',
                style: { stroke: '#30d158' },
              });
            });
          }
        }
      } else {
        // AI responds to the last User argument
        const sourceId = nodeId;
        const targetId = lastUserNodeId;
        edges.push({
          id: `edge_${sourceId}_to_${targetId}`,
          source: sourceId,
          target: targetId,
          type: 'attacks',
          animated: true,
          label: 'challenges',
          style: { stroke: '#ff453a' },
        });
        lastAINodeId = nodeId;
      }
    }

    return NextResponse.json({ nodes, edges });
  } catch (error) {
    console.error('Failed to generate argument map:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
