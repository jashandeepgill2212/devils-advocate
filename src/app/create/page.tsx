'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, BrainCircuit, ShieldAlert, Award, Compass, ArrowRight } from 'lucide-react';

const SUGGESTED_TOPICS = [
  "Artificial intelligence will replace more jobs than it creates.",
  "University degrees are becoming obsolete in the modern economy.",
  "Social media platforms do more harm to society than good.",
  "Remote work is fundamentally better than office work for long-term productivity.",
  "Self-driving cars should completely replace human drivers as soon as technology permits.",
  "Money can buy happiness, provided it is spent correctly.",
  "Programming should be taught as a mandatory core subject in every school."
];

const MODES = [
  {
    id: 'DevilsAdvocate',
    name: "Devil's Advocate",
    description: "The AI aggressively challenges your position, targeting weak links and logic gaps.",
    icon: ShieldAlert
  },
  {
    id: 'Socratic',
    name: "Socratic Method",
    description: "AI asks deep, structural questions to make you expose your own hidden assumptions.",
    icon: Compass
  },
  {
    id: 'Steelman',
    name: "Steelman Engine",
    description: "AI first reconstructs your argument in its strongest form, then introduces robust objections.",
    icon: BrainCircuit
  },
  {
    id: 'ExpertCrossExamination',
    name: "Expert Cross-Examination",
    description: "AI behaves like a specialized domain expert, testing your definitions and causality chains.",
    icon: Award
  }
];

const DIFFICULTIES = [
  { id: 'Beginner', name: 'Beginner', desc: 'Friendly questioning, simple counterarguments.' },
  { id: 'Intermediate', name: 'Intermediate', desc: 'Moderate objections, requests for backing evidence.' },
  { id: 'Advanced', name: 'Advanced', desc: 'Nuanced objections, hidden assumptions exposed.' },
  { id: 'Expert', name: 'Expert', desc: 'Highly rigorous reasoning, adversarial edge cases.' },
  { id: 'Nightmare', name: 'Nightmare', desc: 'AI attacks every logical link, relentless questioning.' },
];

export default function CreateDebatePage() {
  const [topic, setTopic] = useState('');
  const [position, setPosition] = useState('FOR');
  const [customPosition, setCustomPosition] = useState('');
  const [mode, setMode] = useState('DevilsAdvocate');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [length, setLength] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRandomTopic = () => {
    const idx = Math.floor(Math.random() * SUGGESTED_TOPICS.length);
    setTopic(SUGGESTED_TOPICS[idx]);
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);

    try {
      const res = await fetch('/api/debates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          userPosition: position,
          customPositionText: position === 'CUSTOM' ? customPosition : null,
          mode,
          difficulty,
          length
        }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push(`/debate/${data.debate.id}`);
      } else {
        alert(data.error || 'Failed to start debate');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while creating your debate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 500, marginBottom: '8px' }}>
          Configure Reasoning Challenge
        </h1>
        <p style={{ color: 'var(--muted-foreground)' }}>
          Set your topic, select your position, and choose the parameters of the opposing AI opponent.
        </p>
      </div>

      <form onSubmit={handleStart} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px', mdGridTemplateColumns: '1.2fr 0.8fr' }} className="create-grid">
        {/* Left Side fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Topic Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>1. Choose a Topic</h3>
              <button type="button" onClick={handleRandomTopic} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                <Sparkles style={{ width: '12px', height: '12px', color: 'var(--accent)' }} />
                Randomize
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Artificial intelligence will replace more jobs than it creates."
              style={{ width: '100%', resize: 'vertical' }}
            />
            
            {/* Suggested topics drawer */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', marginRight: '4px' }}>
                Suggestions:
              </span>
              {SUGGESTED_TOPICS.slice(0, 3).map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setTopic(t)}
                  style={{
                    padding: '4px 8px',
                    fontSize: '0.75rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    color: 'var(--muted-foreground)',
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted-foreground)'; }}
                >
                  {t.substring(0, 45)}...
                </button>
              ))}
            </div>
          </div>

          {/* Position Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>2. Set Your Position</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setPosition('FOR')}
                className={position === 'FOR' ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '12px', fontSize: '0.95rem' }}
              >
                Defend (FOR)
              </button>
              <button
                type="button"
                onClick={() => setPosition('AGAINST')}
                className={position === 'AGAINST' ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '12px', fontSize: '0.95rem' }}
              >
                Oppose (AGAINST)
              </button>
              <button
                type="button"
                onClick={() => setPosition('CUSTOM')}
                className={position === 'CUSTOM' ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '12px', fontSize: '0.95rem' }}
              >
                Custom Stance
              </button>
            </div>
            {position === 'CUSTOM' && (
              <input
                type="text"
                required
                value={customPosition}
                onChange={(e) => setCustomPosition(e.target.value)}
                placeholder="Briefly state your specific perspective on this topic..."
                style={{ width: '100%' }}
              />
            )}
          </div>

          {/* Mode Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>3. Select Debate Mode</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', smGridTemplateColumns: '1fr 1fr' }} className="mode-grid">
              {MODES.map((m) => {
                const IconComponent = m.icon;
                const selected = mode === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className="glass"
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: selected ? '1px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: selected ? 'rgba(255, 59, 48, 0.02)' : 'rgba(18, 18, 21, 0.4)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'border-color 0.2s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <IconComponent style={{ width: '18px', height: '18px', color: selected ? 'var(--accent)' : 'var(--muted-foreground)' }} />
                      <span style={{ fontWeight: 600, fontSize: '0.95rem', color: selected ? '#ffffff' : '#c4c4c7' }}>
                        {m.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>
                      {m.description}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side Options & CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Difficulty Level */}
          <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Difficulty Level</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {DIFFICULTIES.map((d) => {
                const selected = difficulty === d.id;
                return (
                  <label
                    key={d.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      border: selected ? '1px solid rgba(255, 59, 48, 0.2)' : '1px solid transparent',
                      backgroundColor: selected ? 'rgba(255, 59, 48, 0.05)' : 'transparent',
                    }}
                  >
                    <input
                      type="radio"
                      name="difficulty"
                      checked={selected}
                      onChange={() => setDifficulty(d.id)}
                      style={{ marginTop: '4px', accentColor: 'var(--accent)' }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: selected ? 'var(--accent)' : '#fff' }}>{d.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{d.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Session Length */}
          <div className="glass" style={{ padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Debate Length</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {[
                { id: 'Quick', label: 'Quick', detail: '5 rounds (~10 min)' },
                { id: 'Standard', label: 'Standard', detail: '10 rounds (~20 min)' },
                { id: 'Deep', label: 'Deep', detail: '20 rounds (~40 min)' },
                { id: 'Unlimited', label: 'Unlimited', detail: 'End anytime' },
              ].map((l) => {
                const selected = length === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLength(l.id)}
                    className={selected ? 'btn-primary' : 'btn-secondary'}
                    style={{
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '2px',
                    }}
                  >
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{l.label}</span>
                    <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{l.detail}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="btn-primary"
            style={{ width: '100%', padding: '14px 20px', fontSize: '1.05rem', justifyContent: 'center', fontWeight: 600 }}
          >
            {loading ? 'Initializing Debate State...' : 'Initiate Challenge'}
            <ArrowRight style={{ width: '18px', height: '18px' }} />
          </button>
        </div>
      </form>

      {/* Responsive styles */}
      <style jsx global>{`
        .create-grid {
          grid-template-columns: 1.2fr 0.8fr !important;
        }
        @media (max-width: 991px) {
          .create-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
