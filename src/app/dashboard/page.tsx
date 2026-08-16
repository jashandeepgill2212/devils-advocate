'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Award, TrendingUp, Calendar, Compass, BarChart3, 
  HelpCircle, Swords, ArrowRight, RefreshCw, Star, 
  Lock, CheckCircle2, ChevronRight 
} from 'lucide-react';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt: string | null;
}

interface UserProgress {
  name: string;
  email: string;
  level: string;
  xp: number;
  debatesCompleted: number;
  averageScore: number;
  metrics: {
    logic: number;
    evidence: number;
    relevance: number;
    consistency: number;
    clarity: number;
    persuasiveness: number;
  };
  fallacies: { type: string; count: number }[];
  achievements: Achievement[];
}

interface HistoricalDebate {
  id: string;
  topic: string;
  userPosition: string;
  mode: string;
  difficulty: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  overallScore: number;
  _count?: {
    rounds: number;
  };
}

export default function UserDashboardPage() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [debates, setDebates] = useState<HistoricalDebate[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [scoreFilter, setScoreFilter] = useState(''); // 'high', 'low', 'all'
  
  const router = useRouter();

  const fetchDashboardData = async () => {
    try {
      // Fetch user progress
      const resProgress = await fetch('/api/user/progress');
      if (resProgress.ok) {
        const data = await resProgress.json();
        setProgress(data.progress);
      } else {
        router.push('/login');
        return;
      }

      // Fetch debates list
      const resDebates = await fetch('/api/debates');
      if (resDebates.ok) {
        const data = await resDebates.json();
        setDebates(data.debates);
      }

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading || !progress) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '100px 0' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} className="spinner" />
        <span style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem' }}>Loading your dashboard details...</span>
        <style jsx global>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // Calculate XP level bar percentage
  // Levels: Novice (0-100), Thinker (101-300), Reasoner (301-600), Debater (601-1000), Strategist (1001-1500), Critical Thinker (1501-2200), Master Debater (2201+)
  const getLevelThresholds = (level: string) => {
    switch (level) {
      case 'Novice': return { min: 0, max: 100 };
      case 'Thinker': return { min: 100, max: 300 };
      case 'Reasoner': return { min: 300, max: 600 };
      case 'Debater': return { min: 600, max: 1000 };
      case 'Strategist': return { min: 1000, max: 1500 };
      case 'Critical Thinker': return { min: 1500, max: 2200 };
      default: return { min: 2200, max: 5000 };
    }
  };

  const thresholds = getLevelThresholds(progress.level);
  const xpInCurrentLevel = progress.xp - thresholds.min;
  const levelXpRange = thresholds.max - thresholds.min;
  const xpPercentage = Math.min(Math.max((xpInCurrentLevel / levelXpRange) * 100, 0), 100);

  // Filter historical debates
  const filteredDebates = debates.filter(d => {
    const matchesSearch = d.topic.toLowerCase().includes(search.toLowerCase());
    const matchesMode = modeFilter ? d.mode === modeFilter : true;
    
    let matchesScore = true;
    if (scoreFilter === 'high') matchesScore = d.overallScore >= 80;
    else if (scoreFilter === 'low') matchesScore = d.overallScore < 70 && d.status === 'COMPLETED';

    return matchesSearch && matchesMode && matchesScore;
  });

  return (
    <div className="container" style={{ padding: '40px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Top Welcome Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.05em' }}>
            INTELLECTUAL CENTER
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 600, marginTop: '2px' }}>Welcome, {progress.name}</h1>
        </div>

        <Link href="/create" className="btn-primary" style={{ padding: '12px 20px', fontSize: '0.95rem' }}>
          <Swords style={{ width: '16px', height: '16px' }} />
          New Debate Challenge
          <ArrowRight style={{ width: '14px', height: '14px' }} />
        </Link>
      </div>

      {/* Grid: Stats Overview & Level Up Progress */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', mdGridTemplateColumns: '1.2fr 0.8fr' }} className="stats-layout">
        
        {/* Left Card: Progress Level & XP */}
        <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 59, 48, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent)'
              }}>
                <Award style={{ width: '24px', height: '24px' }} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'block' }}>REASONING RANK</span>
                <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff' }}>{progress.level}</span>
              </div>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'block' }}>TOTAL SCORE</span>
              <span style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent)' }}>{progress.xp} <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>XP</span></span>
            </div>
          </div>

          {/* Level Progress Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--muted-foreground)' }}>Level Progress</span>
              <span style={{ color: '#fff', fontWeight: 500 }}>
                {progress.xp} / {thresholds.max} XP
              </span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--muted)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${xpPercentage}%`, height: '100%', backgroundColor: 'var(--accent)' }} />
            </div>
          </div>
        </div>

        {/* Right Cards: Quick stats rings */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Completed debates count */}
          <div className="glass" style={{ padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyCentert: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>DEBATES RUN</span>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: '#ffffff' }}>{progress.debatesCompleted}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Completed sessions</span>
          </div>

          {/* Average Score */}
          <div className="glass" style={{ padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyCentert: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>AVERAGE RATING</span>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent)' }}>{progress.averageScore} <span style={{ fontSize: '0.95rem', color: 'var(--muted-foreground)' }}>/100</span></span>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Reasoning accuracy</span>
          </div>
        </div>

      </div>

      {/* Main Grid: Historical list vs Charts/Achievements */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '28px', lgGridTemplateColumns: '1.2fr 0.8fr' }} className="main-dashboard-grid">
        
        {/* Left Column: Historical debates list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Your Debate Vault</h2>
            
            {/* Inline filters */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                style={{ padding: '6px 12px', fontSize: '0.8rem', width: '150px' }}
              />
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <option value="">All Modes</option>
                <option value="DevilsAdvocate">Devil's Advocate</option>
                <option value="Socratic">Socratic Method</option>
                <option value="Steelman">Steelman Engine</option>
                <option value="ExpertCrossExamination">Expert Cross-Ex</option>
              </select>
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <option value="">All Scores</option>
                <option value="high">High (&ge;80)</option>
                <option value="low">Needs Improvement (&lt;70)</option>
              </select>
            </div>
          </div>

          {/* List display */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredDebates.length > 0 ? (
              filteredDebates.map((d) => (
                <div key={d.id} className="glass" style={{
                  padding: '20px',
                  borderRadius: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  borderLeft: d.status === 'COMPLETED' ? '3px solid var(--border)' : '3px solid var(--accent)',
                  transition: 'transform 0.2s ease',
                }}
                onClick={() => router.push(d.status === 'COMPLETED' ? `/debate/${d.id}/results` : `/debate/${d.id}`)}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '75%' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar style={{ width: '12px', height: '12px' }} />
                      {new Date(d.startedAt).toLocaleDateString()}
                      &bull;
                      <span style={{ color: d.status === 'COMPLETED' ? 'var(--muted-foreground)' : 'var(--accent)', fontWeight: 600 }}>
                        {d.status === 'COMPLETED' ? 'Completed' : 'Active'}
                      </span>
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff' }}>{d.topic}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                      Position: <strong style={{ color: '#fff' }}>{d.userPosition}</strong> &bull; Mode: <strong>{d.mode}</strong> &bull; Difficulty: <strong style={{ color: 'var(--accent)' }}>{d.difficulty}</strong>
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {d.status === 'COMPLETED' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>SCORE</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 700, color: d.overallScore >= 80 ? 'var(--success)' : 'var(--warning)' }}>
                          {d.overallScore}
                        </span>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent)', padding: '4px 10px', borderRadius: '4px', fontWeight: 600 }}>
                        Resume
                      </span>
                    )}
                    <ChevronRight style={{ width: '18px', height: '18px', color: 'var(--muted-foreground)' }} />
                  </div>
                </div>
              ))
            ) : (
              <div style={{
                border: '1px dashed var(--border)',
                borderRadius: '8px',
                padding: '40px',
                textAlign: 'center',
                color: 'var(--muted-foreground)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Compass style={{ width: '32px', height: '32px', opacity: 0.5 }} />
                <span>No debates found matches filters. Ready to start your first reasoning challenge?</span>
                <Link href="/create" className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  Create Debate
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Achievements & Skills stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Skills Score breakdown */}
          <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 style={{ width: '18px', height: '18px', color: 'var(--accent)' }} />
              Reasoning Skill Breakdown
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {Object.entries(progress.metrics).map(([name, score]) => (
                <div key={name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ textTransform: 'capitalize', color: 'var(--muted-foreground)' }}>{name}</span>
                    <span style={{ fontWeight: 600, color: '#fff' }}>{score}%</span>
                  </div>
                  <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--muted)', borderRadius: '2.5px', overflow: 'hidden' }}>
                    <div style={{ width: `${score}%`, height: '100%', backgroundColor: score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--warning)' : 'var(--accent)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Badges & Achievements</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              {progress.achievements.map((ach) => (
                <div
                  key={ach.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    aspectRatio: '1',
                    borderRadius: '8px',
                    backgroundColor: ach.earned ? 'rgba(255, 59, 48, 0.05)' : 'rgba(255, 255, 255, 0.01)',
                    border: ach.earned ? '1px solid rgba(255, 59, 48, 0.2)' : '1px solid var(--border)',
                    color: ach.earned ? 'var(--accent)' : 'var(--muted-foreground)',
                    position: 'relative',
                    cursor: 'help'
                  }}
                  title={`${ach.name}: ${ach.description} ${ach.earned ? `(Earned ${new Date(ach.earnedAt!).toLocaleDateString()})` : '(Locked)'}`}
                >
                  {ach.earned ? (
                    <Star style={{ width: '22px', height: '22px', fill: 'var(--accent)' }} />
                  ) : (
                    <Lock style={{ width: '20px', height: '20px', opacity: 0.4 }} />
                  )}
                  <span style={{
                    fontSize: '0.65rem',
                    textAlign: 'center',
                    marginTop: '6px',
                    fontWeight: 500,
                    color: ach.earned ? '#ffffff' : 'var(--muted-foreground)',
                    maxWidth: '80%',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap'
                  }}>
                    {ach.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* CSS adjustments for mobile responsive grids */}
      <style jsx global>{`
        .stats-layout {
          grid-template-columns: 1.2fr 0.8fr !important;
        }
        .main-dashboard-grid {
          grid-template-columns: 1.2fr 0.8fr !important;
        }
        @media (max-width: 991px) {
          .stats-layout, .main-dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
