'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Award, LogOut, Menu, X, Swords } from 'lucide-react';

interface UserSession {
  id: string;
  name: string;
  email: string;
  level: string;
  xp: number;
}

export default function Navigation() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (e) {
      console.error('Failed to load session:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setUser(null);
        router.push('/');
        router.refresh();
      }
    } catch (e) {
      console.error('Logout failed:', e);
    }
  };

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderBottom: '1px solid var(--border)',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 1 }}>
          <Swords style={{ color: 'var(--accent)', width: '22px', height: '22px' }} />
          <span style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            fontSize: '1.2rem',
            color: '#ffffff'
          }}>
            DEVIL'S <span style={{ color: 'var(--accent)' }}>ADVOCATE</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <div style={{ display: 'none', alignItems: 'center', gap: '24px', mdDisplay: 'flex' }} className="desktop-menu">
          {loading ? (
            <div style={{ width: '120px', height: '20px' }} className="skeleton" />
          ) : user ? (
            <>
              <Link href="/dashboard" style={{
                color: isActive('/dashboard') ? '#ffffff' : 'var(--muted-foreground)',
                fontWeight: isActive('/dashboard') ? 600 : 400,
                fontSize: '0.95rem'
              }}>
                Dashboard
              </Link>
              <Link href="/create" style={{
                color: isActive('/create') ? '#ffffff' : 'var(--muted-foreground)',
                fontWeight: isActive('/create') ? 600 : 400,
                fontSize: '0.95rem'
              }}>
                New Debate
              </Link>
              
              <div style={{ height: '16px', width: '1px', backgroundColor: 'var(--border)' }} />
              
              {/* User Profile Summary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#ffffff' }}>{user.name}</span>
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 600
                  }}>
                    <Award style={{ width: '12px', height: '12px' }} />
                    {user.level} ({user.xp} XP)
                  </span>
                </div>
                <button onClick={handleLogout} className="btn-secondary" style={{
                  padding: '6px 12px',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <LogOut style={{ width: '14px', height: '14px' }} />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                Sign In
              </Link>
              <Link href="/register" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="btn-secondary" style={{
          padding: '6px',
          display: 'flex',
          mdDisplay: 'none',
        }} className="mobile-toggle">
          {menuOpen ? <X style={{ width: '20px', height: '20px' }} /> : <Menu style={{ width: '20px', height: '20px' }} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="glass" style={{
          position: 'absolute',
          top: '64px',
          left: 0,
          right: 0,
          borderBottom: '1px solid var(--border)',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          zIndex: 99
        }}>
          {user ? (
            <>
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '4px' }}>
                <span style={{ fontSize: '1rem', fontWeight: 600, display: 'block' }}>{user.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                  {user.level} • {user.xp} XP
                </span>
              </div>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link href="/create" onClick={() => setMenuOpen(false)}>New Debate</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="btn-secondary" style={{ width: '100%' }}>
                <LogOut style={{ width: '14px', height: '14px' }} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-outline" style={{ width: '100%', textAlign: 'center' }}>
                Sign In
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      )}

      {/* CSS overrides for desktop/mobile toggle behavior in Vanilla CSS */}
      <style jsx global>{`
        @media (min-width: 768px) {
          .desktop-menu { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-menu { display: none !important; }
          .mobile-toggle { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
