'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Mic, MicOff, Send, Award, AlertTriangle, ArrowRight, 
  Lightbulb, Sparkles, CheckCircle2, Volume2, VolumeX, HelpCircle 
} from 'lucide-react';

interface Fallacy {
  id: string;
  type: string;
  explanation: string;
  howToImprove: string;
}

interface EvidenceItem {
  id: string;
  source: string;
  title: string;
  category: string;
}

interface ArgumentAnalysis {
  id: string;
  claim: string;
  reasoning: string;
  strengthScore: number;
  logicScore: number;
  evidenceScore: number;
  relevanceScore: number;
  consistencyScore: number;
  clarityScore: number;
  persuasivenessScore: number;
  fallacies: Fallacy[];
  evidence: EvidenceItem[];
}

interface DebateRound {
  id: string;
  roundNumber: number;
  speaker: 'USER' | 'AI';
  content: string;
  createdAt: string;
  analysis?: ArgumentAnalysis;
}

interface Debate {
  id: string;
  topic: string;
  userPosition: string;
  customPositionText?: string;
  mode: string;
  difficulty: string;
  status: 'IN_PROGRESS' | 'COMPLETED';
  rounds: DebateRound[];
}

export default function DebateRoomPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [debate, setDebate] = useState<Debate | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  
  // States for actions
  const [submitting, setSubmitting] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  
  // Steelman features
  const [steelmanOpen, setSteelmanOpen] = useState(false);
  const [steelmanLoading, setSteelmanLoading] = useState(false);
  const [steelmanResult, setSteelmanResult] = useState<{
    originalArgument: string;
    strongerVersion: string;
    whyThisIsStronger: string;
    strongestCounterargument: string;
  } | null>(null);

  // Voice features
  const [micActive, setMicActive] = useState(false);
  const [voicePlayback, setVoicePlayback] = useState(false);
  const [listeningText, setListeningText] = useState('Listening...');
  const recognitionRef = useRef<any>(null);

  // Auto scroll
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const fetchDebate = async () => {
    try {
      const res = await fetch(`/api/debates/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDebate(data.debate);
        
        // Auto finish redirect if completed
        if (data.debate.status === 'COMPLETED') {
          router.push(`/debate/${id}/results`);
        }
      } else {
        router.push('/dashboard');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebate();
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [debate?.rounds, aiThinking]);

  // Text to Speech
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop existing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      utterance.onend = () => setVoicePlayback(false);
      utterance.onerror = () => setVoicePlayback(false);
      
      setVoicePlayback(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text to speech not supported in this browser.");
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setVoicePlayback(false);
    }
  };

  // Speech to Text (Web Speech API)
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setMicActive(true);
      setListeningText('Listening...');
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDraft((prev) => prev + (prev ? ' ' : '') + transcript);
    };

    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error", event);
      setMicActive(false);
    };

    rec.onend = () => {
      setMicActive(false);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setMicActive(false);
    }
  };

  // Submit User Argument
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!draft.trim() || submitting) return;

    const userText = draft;
    setDraft('');
    setSubmitting(true);
    setAiThinking(true);

    // Optimistically update UI
    setDebate((prev: any) => {
      if (!prev) return null;
      const nextRounds = [
        ...prev.rounds,
        {
          id: 'temp_user_round',
          roundNumber: prev.rounds.length + 1,
          speaker: 'USER',
          content: userText,
          createdAt: new Date().toISOString(),
        }
      ];
      return { ...prev, rounds: nextRounds };
    });

    try {
      const res = await fetch(`/api/debates/${id}/rounds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userText }),
      });

      const data = await res.json();
      if (res.ok) {
        if (data.status === 'COMPLETED') {
          router.push(`/debate/${id}/results`);
          return;
        }

        // Fetch refreshed debate details containing proper IDs and AI response
        await fetchDebate();

        // Optional: Speak AI's response automatically if voice mode is on
        if (data.aiRound && voicePlayback) {
          speak(data.aiRound.content);
        }
      } else {
        alert(data.error || 'Failed to submit argument');
        await fetchDebate(); // reset state
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during submission.');
      await fetchDebate();
    } finally {
      setSubmitting(false);
      setAiThinking(false);
    }
  };

  // Request Steelman version
  const handleSteelmanRequest = async () => {
    if (!draft.trim() || steelmanLoading) return;
    setSteelmanLoading(true);
    setSteelmanOpen(true);
    setSteelmanResult(null);

    try {
      const res = await fetch(`/api/debates/${id}/steelman`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userArgument: draft }),
      });

      const data = await res.json();
      if (res.ok) {
        setSteelmanResult(data.steelmanResult);
      } else {
        alert(data.error || 'Failed to generate steelman');
        setSteelmanOpen(false);
      }
    } catch (err) {
      console.error(err);
      setSteelmanOpen(false);
    } finally {
      setSteelmanLoading(false);
    }
  };

  const applySteelmanText = () => {
    if (steelmanResult) {
      setDraft(steelmanResult.strongerVersion);
      setSteelmanOpen(false);
    }
  };

  if (loading || !debate) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} className="spinner" />
        <span style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem' }}>Loading Debate Arena...</span>
        <style jsx global>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // Get active turns count
  const userTurns = debate.rounds.filter(r => r.speaker === 'USER').length;
  let maxTurns = 10;
  if (debate.mode === 'Quick') maxTurns = 5;
  else if (debate.mode === 'Deep') maxTurns = 20;
  else if (debate.mode === 'Unlimited') maxTurns = 9999;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      {/* Top Banner Status */}
      <div className="glass" style={{
        padding: '12px 24px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.05em' }}>
            TOPIC OF DEBATE
          </span>
          <span style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff' }}>{debate.topic}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>MODE / DIFFICULTY</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#ffffff' }}>
              {debate.mode} • <span style={{ color: 'var(--accent)' }}>{debate.difficulty}</span>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>ROUND STATUS</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>
              {debate.mode === 'Unlimited' ? `${userTurns} Turns` : `${userTurns} / ${maxTurns} Rounds`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Debate Grid */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr', mdGridTemplateColumns: '1fr 1fr', overflow: 'hidden' }} className="debate-layout">
        
        {/* Left Side: USER Chat & Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)', backgroundColor: '#09090b', overflowY: 'auto', padding: '24px' }}>
          <h3 style={{
            fontSize: '0.8rem',
            letterSpacing: '0.1em',
            color: 'var(--muted-foreground)',
            fontWeight: 700,
            marginBottom: '16px',
            borderBottom: '1px solid var(--border)',
            paddingBottom: '8px'
          }}>
            YOUR PERSPECTIVE (FOR)
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
            {debate.rounds.filter(r => r.speaker === 'USER').map((round) => (
              <div key={round.id} className="glass" style={{ padding: '16px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#a8a8b3' }}>Round {round.roundNumber}</span>
                  {round.analysis && (
                    <div style={{
                      padding: '3px 8px',
                      backgroundColor: 'rgba(48, 209, 88, 0.1)',
                      border: '1px solid rgba(48, 209, 88, 0.2)',
                      borderRadius: '12px',
                      color: 'var(--success)',
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}>
                      Strength: {round.analysis.strengthScore}/100
                    </div>
                  )}
                </div>

                <p style={{ fontSize: '0.95rem', color: '#ffffff', whiteSpace: 'pre-wrap' }}>{round.content}</p>

                {/* Sub-analysis indicators */}
                {round.analysis && (
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {/* Fallacy Warnings */}
                    {round.analysis.fallacies && round.analysis.fallacies.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {round.analysis.fallacies.map((fal) => (
                          <div key={fal.id} style={{
                            display: 'flex',
                            gap: '8px',
                            backgroundColor: 'rgba(255, 159, 10, 0.08)',
                            border: '1px solid rgba(255, 159, 10, 0.15)',
                            borderRadius: '4px',
                            padding: '8px 12px',
                            fontSize: '0.8rem',
                            color: 'var(--warning)'
                          }}>
                            <AlertTriangle style={{ width: '14px', height: '14px', flexShrink: 0, marginTop: '2px' }} />
                            <div>
                              <strong>Logical Fallacy: {fal.type}</strong>
                              <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '2px' }}>
                                {fal.explanation} <span style={{ color: '#ffffff', fontStyle: 'italic' }}>Tip: {fal.howToImprove}</span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Evidence Cited */}
                    {round.analysis.evidence && round.analysis.evidence.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {round.analysis.evidence.map((ev) => (
                          <div key={ev.id} style={{
                            fontSize: '0.75rem',
                            padding: '4px 8px',
                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid var(--border)',
                            borderRadius: '4px',
                            color: 'var(--muted-foreground)'
                          }}>
                            ✓ Cited {ev.source}: "{ev.title.substring(0, 30)}..."
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {submitting && (
              <div className="skeleton" style={{ height: '100px', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>Analyzing argument consistency...</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: AI Chat (Devil's Advocate) */}
        <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#0c0c0f', overflowY: 'auto', padding: '24px' }}>
          <h3 style={{
            fontSize: '0.8rem',
            letterSpacing: '0.1em',
            color: 'var(--accent)',
            fontWeight: 700,
            marginBottom: '16px',
            borderBottom: '1px solid var(--border)',
            paddingBottom: '8px'
          }}>
            DEVIL'S ADVOCATE (AGAINST)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
            {debate.rounds.filter(r => r.speaker === 'AI').map((round, idx) => (
              <div key={round.id} className="glass" style={{
                padding: '16px',
                borderRadius: '8px',
                borderLeft: '3px solid var(--accent)',
                backgroundColor: 'rgba(255, 59, 48, 0.01)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}>Round {round.roundNumber}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => speak(round.content)} className="btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                      <Volume2 style={{ width: '12px', height: '12px' }} />
                      Listen
                    </button>
                  </div>
                </div>

                <p style={{ fontSize: '0.95rem', color: '#e4e4e7', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{round.content}</p>
              </div>
            ))}

            {aiThinking && (
              <div className="glass" style={{
                padding: '16px',
                borderRadius: '8px',
                borderLeft: '3px solid var(--accent)',
                backgroundColor: 'rgba(255, 59, 48, 0.01)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '6px', height: '6px', backgroundColor: 'var(--accent)', borderRadius: '50%', animation: 'pulse 1s infinite alternate' }} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}>Opponent responding...</span>
                </div>
                <div className="skeleton" style={{ height: '16px', width: '90%', borderRadius: '4px' }} />
                <div className="skeleton" style={{ height: '16px', width: '70%', borderRadius: '4px' }} />
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Input Tray & Speech Micro-interactions */}
      <div className="glass" style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', backgroundColor: '#09090b' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '16px', alignItems: 'center', position: 'relative' }}>
          
          {/* Voice Speech Toggle */}
          <button
            type="button"
            onClick={micActive ? stopListening : startListening}
            className={micActive ? 'btn-primary' : 'btn-secondary'}
            style={{
              padding: '12px',
              borderRadius: '50%',
              flexShrink: 0,
              width: '44px',
              height: '44px',
              position: 'relative'
            }}
            title="Speech to Text"
          >
            {micActive ? (
              <>
                <MicOff style={{ width: '18px', height: '18px' }} />
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  width: '10px',
                  height: '10px',
                  backgroundColor: 'var(--accent)',
                  borderRadius: '50%',
                  animation: 'ping 1s infinite'
                }} />
              </>
            ) : (
              <Mic style={{ width: '18px', height: '18px' }} />
            )}
          </button>

          {/* Text Input area */}
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              required
              disabled={submitting || aiThinking}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={micActive ? listeningText : "State your argument. Address their objections directly..."}
              style={{ width: '100%', padding: '12px 14px', borderRadius: '6px', fontSize: '0.95rem' }}
            />
            {voicePlayback && (
              <button
                type="button"
                onClick={stopSpeaking}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(255, 59, 48, 0.1)',
                  border: '1px solid rgba(255, 59, 48, 0.2)',
                  color: 'var(--accent)',
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <VolumeX style={{ width: '12px', height: '12px' }} />
                Mute Playback
              </button>
            )}
          </div>

          {/* Steelman coaching button */}
          <button
            type="button"
            disabled={!draft.trim() || submitting || aiThinking}
            onClick={handleSteelmanRequest}
            className="btn-secondary"
            style={{ padding: '12px', flexShrink: 0 }}
            title="Steelman My Argument"
          >
            <Lightbulb style={{ width: '18px', height: '18px', color: 'var(--warning)' }} />
            <span style={{ display: 'none', lgDisplay: 'inline' }} className="steelman-label">Steelman</span>
          </button>

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={!draft.trim() || submitting || aiThinking}
            className="btn-primary"
            style={{ padding: '12px 18px', flexShrink: 0 }}
          >
            <Send style={{ width: '16px', height: '16px' }} />
            <span>Send</span>
          </button>
        </form>
      </div>

      {/* Steelman Drawer Overlay */}
      {steelmanOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '500px',
          backgroundColor: '#0c0c0f',
          borderLeft: '1px solid var(--border)',
          zIndex: 101,
          boxShadow: '-8px 0 32px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'transform 0.3s ease'
        }}>
          {/* Header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.2rem' }}>
              <Lightbulb style={{ color: 'var(--warning)', width: '20px', height: '20px' }} />
              Steelman Engine
            </h3>
            <button onClick={() => setSteelmanOpen(false)} className="btn-secondary" style={{ padding: '4px 8px', fontSize: '0.85rem' }}>
              Close
            </button>
          </div>

          {/* Content */}
          <div style={{ padding: '24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {steelmanLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>Constructing the strongest logical version of your claim...</span>
                <div className="skeleton" style={{ height: '120px', borderRadius: '6px' }} />
                <div className="skeleton" style={{ height: '80px', borderRadius: '6px' }} />
              </div>
            ) : steelmanResult ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>YOUR ORIGINAL ARGUMENT</span>
                  <div className="glass" style={{ padding: '12px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>
                    {steelmanResult.originalArgument}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>STRONGER STEELMAN VERSION</span>
                  <div className="glass" style={{ padding: '14px', borderRadius: '6px', borderLeft: '3px solid var(--success)', fontSize: '0.9rem', color: '#ffffff' }}>
                    {steelmanResult.strongerVersion}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>WHY THIS IS STRONGER</span>
                  <p style={{ fontSize: '0.85rem', color: '#c4c4c7', lineHeight: '1.4' }}>
                    {steelmanResult.whyThisIsStronger}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>ANTICIPATED OBJECTION</span>
                  <div className="glass" style={{ padding: '12px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>
                    {steelmanResult.strongestCounterargument}
                  </div>
                </div>

                <button onClick={applySteelmanText} className="btn-primary" style={{ width: '100%', padding: '12px', marginTop: '12px' }}>
                  Use Stronger Version
                  <Sparkles style={{ width: '14px', height: '14px' }} />
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Global CSS adjustments for animations and drawer */}
      <style jsx global>{`
        @keyframes pulse { 0% { opacity: 0.4; } 100% { opacity: 1; } }
        @keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }
        
        .debate-layout {
          grid-template-columns: 1fr 1fr !important;
        }

        @media (max-width: 991px) {
          .debate-layout {
            grid-template-columns: 1fr !important;
            grid-template-rows: 1fr 1fr !important;
          }
          .steelman-label { display: none !important; }
        }

        @media (min-width: 1200px) {
          .steelman-label { display: inline !important; }
        }
      `}</style>
    </div>
  );
}
