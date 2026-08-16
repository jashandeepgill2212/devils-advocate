'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Award, TrendingUp, AlertTriangle, AlertCircle, FileText, 
  Lightbulb, ShieldAlert, GitFork, ArrowLeft, RotateCcw, 
  ChevronRight, BookOpen 
} from 'lucide-react';
import { ReactFlow, Controls, Background, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface Metric {
  metric: string;
  score: number;
}

interface Round {
  id: string;
  roundNumber: number;
  speaker: string;
  content: string;
  analysis?: {
    strengthScore: number;
    logicScore: number;
    evidenceScore: number;
    relevanceScore: number;
    consistencyScore: number;
    clarityScore: number;
    persuasivenessScore: number;
    claim: string;
    reasoning: string;
    fallacies: {
      type: string;
      explanation: string;
      howToImprove: string;
    }[];
    evidence: {
      source: string;
      title: string;
      category: string;
    }[];
  };
}

interface JudgeReport {
  overallScore: number;
  metrics: {
    logic: number;
    evidence: number;
    consistency: number;
    rebuttals: number;
    clarity: number;
    persuasiveness: number;
  };
  strongestArgument: {
    text: string;
    explanation: string;
  };
  weakestArgument: {
    text: string;
    explanation: string;
    howToImprove: string;
  };
  fallaciesSummary: {
    type: string;
    count: number;
  }[];
  missedOpportunities: string[];
  bestOpponentArgument: {
    text: string;
    howToRebut: string;
  };
  improvementPlan: {
    biggestWeakness: string;
    recommendedPractice: string;
    nextChallenge: string;
  };
}

export default function ResultsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'performance' | 'map' | 'replay'>('performance');
  const [debate, setDebate] = useState<any>(null);
  const [judgeReport, setJudgeReport] = useState<JudgeReport | null>(null);
  const [mapData, setMapData] = useState<{ nodes: any[]; edges: any[] }>({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);
  
  // Selected Map Node State
  const [selectedNode, setSelectedNode] = useState<any>(null);
  
  // Replay states for "what could I have said"
  const [expandedReplay, setExpandedReplay] = useState<Record<string, boolean>>({});

  const fetchData = async () => {
    try {
      // 1. Fetch Debate Details
      const resDebate = await fetch(`/api/debates/${id}`);
      if (!resDebate.ok) {
        router.push('/dashboard');
        return;
      }
      const dataDebate = await resDebate.json();
      setDebate(dataDebate.debate);

      // 2. Fetch Judge Report (analysis)
      const resJudge = await fetch(`/api/debates/${id}/analysis`);
      if (resJudge.ok) {
        const dataJudge = await resJudge.json();
        setJudgeReport(dataJudge.judgeReport);
      }

      // 3. Fetch Argument Map Nodes/Edges
      const resMap = await fetch(`/api/debates/${id}/argument-map`);
      if (resMap.ok) {
        const dataMap = await resMap.json();
        setMapData(dataMap);
      }

    } catch (e) {
      console.error('Failed to load results:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const onNodeClick = (_event: any, node: any) => {
    setSelectedNode(node);
  };

  if (loading || !debate || !judgeReport) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyCentert: 'center', gap: '16px', padding: '100px 0' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} className="spinner" />
        <span style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem' }}>Compiling debate results & reasoning scorecard...</span>
        <style jsx global>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // Generate suggested alternative responses for debate replays
  const getAlternativeResponses = (roundContent: string) => {
    return [
      `Incorporate a structural framework: Instead of stating individuals will suffer, frame the argument around Jevons Paradox—increased efficiency in coding triggers higher demand, which shifts work profile requirements rather than eliminating the occupation outright.`,
      `Leverage empirical backing: Address corporate overhead costs. Cite that tech firms spending less on raw development increases their allocation for custom features and local API integrations, keeping developer counts steady.`,
      `Acknowledge and pivot: Grant that basic repetitive coding is automated, but argue that human orchestration and software architecture alignment with dynamic business objectives remain bottleneck dependencies.`
    ];
  };

  return (
    <div className="container" style={{ padding: '40px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Banner Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => router.push('/dashboard')} className="btn-secondary" style={{ padding: '8px 12px' }}>
            <ArrowLeft style={{ width: '16px', height: '16px' }} />
            Back to Dashboard
          </button>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>DEBATE SUMMARY</span>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 600 }}>{debate.topic}</h1>
          </div>
        </div>

        <button onClick={() => router.push('/create')} className="btn-primary" style={{ padding: '10px 18px' }}>
          <RotateCcw style={{ width: '14px', height: '14px' }} />
          New Debate
        </button>
      </div>

      {/* Tabs selectors */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', gap: '24px' }}>
        {[
          { id: 'performance', label: 'Performance Report', icon: Award },
          { id: 'map', label: 'Interactive Argument Map', icon: GitFork },
          { id: 'replay', label: 'Transcript & Replay Coaching', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                background: 'none',
                border: 'none',
                color: active ? '#ffffff' : 'var(--muted-foreground)',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                padding: '12px 6px',
                fontSize: '0.95rem',
                fontWeight: active ? 600 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                borderRadius: 0,
              }}
            >
              <Icon style={{ width: '16px', height: '16px', color: active ? 'var(--accent)' : 'var(--muted-foreground)' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENTS */}

      {/* 1. PERFORMANCE TAB */}
      {activeTab === 'performance' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '28px', mdGridTemplateColumns: '1.2fr 0.8fr' }} className="results-grid">
          
          {/* Left Column: Scores & Weak/Strong details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* Score Metrics */}
            <div className="glass" style={{ padding: '28px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Reasoning Scorecard</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', smGridTemplateColumns: 'repeat(3, 1fr)' }}>
                {Object.entries(judgeReport.metrics).map(([metric, score]) => (
                  <div key={metric} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', textTransform: 'capitalize' }}>
                      {metric}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, height: '6px', backgroundColor: 'var(--muted)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${score}%`, height: '100%', backgroundColor: score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--warning)' : 'var(--accent)' }} />
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strongest and Weakest Arguments */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', smGridTemplateColumns: '1fr 1fr' }} className="argument-comparison">
              {/* Strongest */}
              <div className="glass" style={{ padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid var(--success)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>YOUR STRONGEST ARGUMENT</span>
                <p style={{ fontSize: '0.9rem', color: '#ffffff', fontStyle: 'italic' }}>
                  "{judgeReport.strongestArgument.text}"
                </p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '2px' }}>JUDGE'S EVALUATION</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>
                    {judgeReport.strongestArgument.explanation}
                  </p>
                </div>
              </div>

              {/* Weakest */}
              <div className="glass" style={{ padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid var(--accent)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>YOUR WEAKEST ARGUMENT</span>
                <p style={{ fontSize: '0.9rem', color: '#ffffff', fontStyle: 'italic' }}>
                  "{judgeReport.weakestArgument.text}"
                </p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '2px' }}>CRITIQUE</span>
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>
                      {judgeReport.weakestArgument.explanation}
                    </p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600, display: 'block', marginBottom: '2px' }}>HOW TO IMPROVE</span>
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: '1.4', fontStyle: 'italic' }}>
                      {judgeReport.weakestArgument.howToImprove}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Replay coaching feedback: Best counterargument faced */}
            <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>STRONGEST OBJECTION FACED</span>
              <p style={{ fontSize: '0.9rem', color: '#e4e4e7', fontStyle: 'italic' }}>
                "{judgeReport.bestOpponentArgument.text}"
              </p>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>RECOMMENDED COUNTER-STRATEGY</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: '1.5' }}>
                  {judgeReport.bestOpponentArgument.howToRebut}
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Overall score and Coaching Plan */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* Overall Score Circle */}
            <div className="glass" style={{ padding: '28px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyCentert: 'center', textAlign: 'center', gap: '12px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', letterSpacing: '0.05em' }}>OVERALL PERFORMANCE SCORE</span>
              <div style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                border: '6px solid var(--border)',
                borderTopColor: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: '8px'
              }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: '#ffffff' }}>{judgeReport.overallScore}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', position: 'absolute', bottom: '16px' }}>/ 100</span>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', marginTop: '8px', lineHeight: '1.4' }}>
                Great logic structure. Focus on bolstering your factual claims with empirical sources to improve evidence scoring.
              </span>
            </div>

            {/* Fallacies detected summary */}
            <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Frequent Fallacies Detected</h3>
              {judgeReport.fallaciesSummary.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {judgeReport.fallaciesSummary.map((f, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertTriangle style={{ width: '16px', height: '16px', color: 'var(--warning)' }} />
                        <span style={{ fontSize: '0.9rem', color: '#e4e4e7', fontWeight: 500 }}>{f.type}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', backgroundColor: 'rgba(255, 159, 10, 0.1)', color: 'var(--warning)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                        {f.count} {f.count === 1 ? 'time' : 'times'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.85rem' }}>
                  <CheckCircle2 style={{ width: '16px', height: '16px' }} />
                  <span>Excellent! No logical fallacies detected.</span>
                </div>
              )}
            </div>

            {/* Missed Opportunities coaching */}
            <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lightbulb style={{ color: 'var(--warning)', width: '18px', height: '18px' }} />
                Missed Arguments
              </h3>
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {judgeReport.missedOpportunities.map((op, idx) => (
                  <li key={idx} style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>{op}</li>
                ))}
              </ul>
            </div>

            {/* Personalised reasoning improvement plan */}
            <div className="glass" style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(255, 59, 48, 0.2)', backgroundColor: 'rgba(255, 59, 48, 0.01)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent)' }}>Improvement Plan</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <strong style={{ fontSize: '0.8rem', color: '#fff', display: 'block', marginBottom: '2px' }}>PRIMARY WEAKNESS</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>{judgeReport.improvementPlan.biggestWeakness}</span>
                </div>
                <div>
                  <strong style={{ fontSize: '0.8rem', color: '#fff', display: 'block', marginBottom: '2px' }}>PRACTICE DRILL</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>{judgeReport.improvementPlan.recommendedPractice}</span>
                </div>
                <div>
                  <strong style={{ fontSize: '0.8rem', color: '#fff', display: 'block', marginBottom: '2px' }}>NEXT CHALLENGE</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>{judgeReport.improvementPlan.nextChallenge}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. ARGUMENT MAP TAB */}
      {activeTab === 'map' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>
            Interactive argument map: Nodes represent user assertions (left), AI rebuttals (right) and supporting claims or detected flaws. Drag to explore, zoom, and select a node to view its logical context.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', lgGridTemplateColumns: '1.5fr 0.5fr' }} className="map-grid">
            
            {/* React Flow Graph Wrapper */}
            <div style={{ height: '600px', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#09090b', position: 'relative' }}>
              {mapData.nodes.length > 0 ? (
                <ReactFlow
                  nodes={mapData.nodes}
                  edges={mapData.edges}
                  onNodeClick={onNodeClick}
                  fitView
                  style={{ width: '100%', height: '100%' }}
                >
                  <Background color="#232329" gap={20} />
                  <Controls />
                  <MiniMap nodeStrokeWidth={3} zoomable pannable style={{ backgroundColor: '#0c0c0f', border: '1px solid var(--border)' }} />
                </ReactFlow>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--muted-foreground)' }}>
                  No argument nodes available.
                </div>
              )}
            </div>

            {/* Selected Node Details Sidepanel */}
            <div className="glass" style={{ padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px', height: '600px', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                Node Inspector
              </h3>
              
              {selectedNode ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600 }}>NODE TYPE</span>
                    <span style={{ fontSize: '0.85rem', display: 'block', fontWeight: 500, textTransform: 'uppercase', color: '#fff', marginTop: '2px' }}>
                      {selectedNode.type}
                    </span>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>CONTENT</span>
                    <p style={{ fontSize: '0.85rem', color: '#e4e4e7', marginTop: '4px', lineHeight: '1.4', wordBreak: 'break-word' }}>
                      {selectedNode.data.fullText || selectedNode.data.label}
                    </p>
                  </div>

                  {selectedNode.data.strengthScore !== undefined && (
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>ARGUMENT STRENGTH</span>
                      <span style={{ fontSize: '0.9rem', display: 'block', fontWeight: 600, color: 'var(--success)' }}>
                        {selectedNode.data.strengthScore} / 100
                      </span>
                    </div>
                  )}

                  {selectedNode.type === 'fallacy' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: 'rgba(255, 159, 10, 0.05)', padding: '12px', border: '1px solid rgba(255, 159, 10, 0.1)', borderRadius: '6px' }}>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: 600 }}>DETECTED FALLACY</span>
                        <strong style={{ display: 'block', fontSize: '0.85rem', color: '#fff' }}>{selectedNode.data.type}</strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>EXPLANATION</span>
                        <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', marginTop: '2px' }}>{selectedNode.data.explanation}</p>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 600 }}>IMPROVEMENT DRIP</span>
                        <p style={{ fontSize: '0.8rem', color: '#fff', fontStyle: 'italic', marginTop: '2px' }}>{selectedNode.data.howToImprove}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyCentert: 'center', height: '100%', color: 'var(--muted-foreground)', textAlign: 'center', gap: '8px', paddingTop: '100px' }}>
                  <GitFork style={{ width: '24px', height: '24px', opacity: 0.5 }} />
                  <span style={{ fontSize: '0.85rem' }}>Select any map node to inspect claims, assumptions, fallacies and evidence details.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. REPLAY TRANSCRIPT TAB */}
      {activeTab === 'replay' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>
            Replay the entire debate session round-by-round. Inspect logical strength, claims, fallacies, and view alternative response strategies to learn what you could have said instead.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {debate.rounds.map((round: Round) => {
              const isUser = round.speaker === 'USER';
              return (
                <div key={round.id} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '20px',
                    borderRadius: '10px',
                    backgroundColor: isUser ? '#09090b' : '#0c0c0f',
                    border: '1px solid var(--border)',
                    borderLeft: isUser ? '3px solid #a8a8b3' : '3px solid var(--accent)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isUser ? 'var(--muted-foreground)' : 'var(--accent)' }}>
                        {isUser ? `YOUR ARGUMENT (Round ${round.roundNumber})` : `DEVIL'S ADVOCATE (Round ${round.roundNumber})`}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.95rem', color: '#ffffff', whiteSpace: 'pre-wrap' }}>{round.content}</p>

                    {isUser && round.analysis && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: '12px' }}>
                        <div>
                          <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>LOGICAL CONSISTENCY</span>
                          <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600 }}>{round.analysis.logicScore}/100</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>EVIDENCE SUFFICIENCY</span>
                          <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600 }}>{round.analysis.evidenceScore}/100</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>PERSUASIVENESS</span>
                          <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600 }}>{round.analysis.persuasivenessScore}/100</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Alternative response strategies accordion for USER turns */}
                  {isUser && (
                    <div style={{ alignSelf: 'flex-start', marginLeft: '12px' }}>
                      <button
                        onClick={() => setExpandedReplay(prev => ({ ...prev, [round.id]: !prev[round.id] }))}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent)',
                          fontSize: '0.85rem',
                          fontWeight: 500,
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <ChevronRight style={{ width: '14px', height: '14px', transform: expandedReplay[round.id] ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                        What could I have said instead?
                      </button>

                      {expandedReplay[round.id] && (
                        <div className="glass" style={{
                          marginTop: '8px',
                          borderRadius: '8px',
                          padding: '16px',
                          maxWidth: '650px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px',
                          backgroundColor: 'rgba(255, 59, 48, 0.02)',
                        }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.02em' }}>
                            COACH'S RESPONSE STRATEGIES
                          </span>
                          {getAlternativeResponses(round.content).map((strategy, sIdx) => (
                            <div key={sIdx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>{sIdx + 1}.</span>
                              <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>{strategy}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Responsive layout styles */}
      <style jsx global>{`
        .results-grid {
          grid-template-columns: 1.2fr 0.8fr !important;
        }
        .map-grid {
          grid-template-columns: 1.4fr 0.6fr !important;
        }
        @media (max-width: 991px) {
          .results-grid, .map-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
