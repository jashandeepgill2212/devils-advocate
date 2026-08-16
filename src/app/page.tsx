'use client';

import Link from 'next/link';
import { Swords, BarChart3, HelpCircle, GraduationCap, GitFork, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Hero Section */}
      <section style={{
        padding: '80px 0 100px 0',
        borderBottom: '1px solid var(--border)',
        background: 'radial-gradient(circle at 50% 30%, rgba(255, 59, 48, 0.05) 0%, transparent 70%)',
      }}>
        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '48px',
          alignItems: 'center',
        }} className="hero-grid">
          {/* Left Text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: 'rgba(255, 59, 48, 0.1)',
              border: '1px solid rgba(255, 59, 48, 0.2)',
              borderRadius: '20px',
              width: 'fit-content'
            }}>
              <Swords style={{ color: 'var(--accent)', width: '14px', height: '14px' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '0.05em' }}>
                AI-POWERED ARGUMENT ENGINE
              </span>
            </div>
            
            <h1 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '3.5rem',
              lineHeight: '1.1',
              fontWeight: 500,
              maxWidth: '600px'
            }}>
              Devil's Advocate
            </h1>
            
            <p style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.8rem',
              lineHeight: '1.3',
              color: 'var(--accent)',
              fontStyle: 'italic',
              fontWeight: 400
            }}>
              Challenge your thinking, not just your answer.
            </p>
            
            <p style={{
              fontSize: '1.1rem',
              color: 'var(--muted-foreground)',
              maxWidth: '540px',
              lineHeight: '1.6'
            }}>
              Enter an argument. Defend your position. Face an AI opponent, coach, and analyst designed to dissect your reasoning, identify logical fallacies, and strengthen your critical thinking.
            </p>
            
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
              <Link href="/create" className="btn-primary" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                Start a Debate
                <ArrowRight style={{ width: '16px', height: '16px' }} />
              </Link>
              <a href="#how-it-works" className="btn-secondary" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                Explore How It Works
              </a>
            </div>
          </div>

          {/* Right Visual Representation (Opposing Viewpoints converging) */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            height: '400px',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            backgroundColor: '#0c0c0f',
            overflow: 'hidden',
          }}>
            {/* Ambient glows */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '200px',
              height: '200px',
              background: 'radial-gradient(circle, rgba(255, 59, 48, 0.15) 0%, transparent 70%)',
              filter: 'blur(30px)',
              pointerEvents: 'none'
            }} />
            
            {/* Inline SVG Graphic of Converging Arguments */}
            <svg width="360" height="300" viewBox="0 0 360 300" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ zIndex: 1 }}>
              {/* Central Engine Node */}
              <circle cx="180" cy="150" r="32" fill="#121215" stroke="var(--accent)" strokeWidth="2" />
              <circle cx="180" cy="150" r="16" fill="rgba(255, 59, 48, 0.2)" />
              <path d="M174 150L186 150M180 144L180 156" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
              
              {/* Opposing Node Left: User FOR */}
              <g transform="translate(60, 80)">
                <circle cx="0" cy="0" r="24" fill="#121215" stroke="#a8a8b3" strokeWidth="1.5" />
                <text x="0" y="5" fill="#ffffff" fontSize="10" textAnchor="middle" fontWeight="bold">FOR</text>
                <circle cx="0" cy="0" r="4" fill="#30d158" />
              </g>

              {/* Opposing Node Right: AI AGAINST */}
              <g transform="translate(300, 80)">
                <circle cx="0" cy="0" r="24" fill="#121215" stroke="#a8a8b3" strokeWidth="1.5" />
                <text x="0" y="5" fill="#ffffff" fontSize="10" textAnchor="middle" fontWeight="bold">AGAINST</text>
                <circle cx="0" cy="0" r="4" fill="var(--accent)" />
              </g>

              {/* Supporting nodes */}
              <circle cx="80" cy="220" r="12" fill="#121215" stroke="#232329" strokeWidth="1.5" />
              <circle cx="280" cy="220" r="12" fill="#121215" stroke="#232329" strokeWidth="1.5" />
              <circle cx="180" cy="60" r="10" fill="#121215" stroke="#232329" strokeWidth="1.5" />

              {/* Connections (Lines) */}
              <line x1="84" y1="80" x2="148" y2="135" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="276" y1="80" x2="212" y2="135" stroke="var(--accent)" strokeWidth="1.5" opacity="0.6" />
              <line x1="92" y1="215" x2="156" y2="165" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <line x1="268" y1="215" x2="204" y2="165" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <line x1="180" y1="70" x2="180" y2="118" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />

              {/* Argument Map Graphic details */}
              <path d="M148 135L154 125M148 135L158 138" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
              <path d="M212 135L202 138M212 135L206 125" stroke="var(--accent)" strokeWidth="1.5" />
              
              <text x="180" y="205" fill="var(--muted-foreground)" fontSize="9" textAnchor="middle" letterSpacing="0.05em">DEBATE ENGINE</text>
            </svg>
            
            <div style={{
              position: 'absolute',
              bottom: '16px',
              fontSize: '0.8rem',
              color: 'var(--muted-foreground)',
              letterSpacing: '0.02em'
            }}>
              Structured Argument Conformance Flow
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof & Capability Highlights */}
      <section id="how-it-works" style={{ padding: '80px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            fontSize: '2rem',
            marginBottom: '48px',
            fontFamily: 'var(--font-serif)',
            fontWeight: 500
          }}>
            Engineered for Intellectual Rigor
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px'
          }}>
            {/* Card 1: Debate */}
            <div className="glass" style={{ padding: '24px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: 'var(--muted)', display: 'flex', alignItems: 'center', justifyCentert: 'center', color: 'var(--accent)' }}>
                <Swords style={{ width: '20px', height: '20px' }} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Debate</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                Engage with an AI opponent across multiple modes like Socratic, Steelman, or Nightmare. The AI escalates based on your logic and never blindly agrees.
              </p>
            </div>

            {/* Card 2: Analyze */}
            <div className="glass" style={{ padding: '24px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: 'var(--muted)', display: 'flex', alignItems: 'center', justifyCentert: 'center', color: 'var(--accent)' }}>
                <GitFork style={{ width: '20px', height: '20px' }} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Analyze</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                Every argument is parsed in real time. The engine extracts claim pathways, tests assumptions, and builds a fully interactive visual argument graph.
              </p>
            </div>

            {/* Card 3: Improve */}
            <div className="glass" style={{ padding: '24px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: 'var(--muted)', display: 'flex', alignItems: 'center', justifyCentert: 'center', color: 'var(--accent)' }}>
                <HelpCircle style={{ width: '20px', height: '20px' }} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Improve</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                Receive instant flagging for logical fallacies (circular reasoning, hasty generalizations) and suggestions on how to restructure your assertions.
              </p>
            </div>

            {/* Card 4: Master */}
            <div className="glass" style={{ padding: '24px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: 'var(--muted)', display: 'flex', alignItems: 'center', justifyCentert: 'center', color: 'var(--accent)' }}>
                <BarChart3 style={{ width: '20px', height: '20px' }} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Master</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                Review detailed post-debate performance scorecard metrics (logic, evidence, consistency), earn XP, and rank up from Novice to Master Debater.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '40px 0', borderTop: '1px solid var(--border)', backgroundColor: '#060608', color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            © 2026 Devil's Advocate. Crafted for intellectual growth.
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <Link href="/create">Start Debate</Link>
            <Link href="/dashboard">Dashboard</Link>
            <a href="https://github.com" target="_blank" rel="noreferrer">Open Source</a>
          </div>
        </div>
      </footer>

      {/* Hero Grid layout styles */}
      <style jsx global>{`
        .hero-grid {
          grid-template-columns: 1.2fr 0.8fr !important;
        }
        @media (max-width: 991px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .hero-grid div {
            align-items: center !important;
            margin: 0 auto;
          }
        }
      `}</style>
    </div>
  );
}
