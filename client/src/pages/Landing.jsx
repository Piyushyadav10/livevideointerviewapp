import React from 'react';
import { Link } from 'react-router-dom';
import { HiCode, HiVideoCamera, HiChat, HiLightningBolt, HiSun, HiMoon } from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';

const features = [
  { icon: <HiCode style={{ width: 24, height: 24 }} />, title: 'Live Code Editor', desc: 'Collaborative Monaco editor with real-time sync across all participants.' },
  { icon: <HiVideoCamera style={{ width: 24, height: 24 }} />, title: 'Video Conferencing', desc: 'Crystal-clear WebRTC video and audio with toggle controls.' },
  { icon: <HiChat style={{ width: 24, height: 24 }} />, title: 'In-Session Chat', desc: 'Real-time messaging with timestamps to keep conversations flowing.' },
  { icon: <HiLightningBolt style={{ width: 24, height: 24 }} />, title: 'Code Execution', desc: 'Run code instantly in JavaScript, Python, Java, or C++.' },
];

export default function Landing() {
  const user = useAuthStore((s) => s.user);
  const { theme, setTheme } = useThemeStore();

  const s = {
    page: { minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 0.3s ease' },
    nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', maxWidth: 1200, margin: '0 auto' },
    logo: { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' },
    logoIcon: { width: 36, height: 36, background: 'linear-gradient(135deg, #1a73e8, #4285f4)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    logoText: { fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' },
    navRight: { display: 'flex', alignItems: 'center', gap: 8 },
    themeBtn: { width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--border-primary)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' },
    navLink: { padding: '10px 20px', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', borderRadius: 999, transition: 'all 0.2s' },
    hero: { textAlign: 'center', padding: '80px 24px 64px', maxWidth: 800, margin: '0 auto' },
    badge: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, background: 'var(--accent-soft)', border: '1px solid var(--accent-border)', color: 'var(--accent)', fontSize: '0.8125rem', fontWeight: 500, marginBottom: 32 },
    dot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' },
    h1: { fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.15, marginBottom: 20, letterSpacing: '-0.02em' },
    h1Accent: { background: 'linear-gradient(135deg, #1a73e8, #34a853)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' },
    sub: { fontSize: '1.125rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.7 },
    ctas: { display: 'flex', justifyContent: 'center', gap: 12 },
    primaryBtn: { padding: '14px 32px', borderRadius: 999, background: '#1a73e8', color: '#fff', fontWeight: 600, fontSize: '1rem', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(26,115,232,0.35)', textDecoration: 'none', transition: 'all 0.2s' },
    secondaryBtn: { padding: '14px 32px', borderRadius: 999, background: 'transparent', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', textDecoration: 'none', transition: 'all 0.2s' },
    features: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px' },
    featureCard: { padding: 28, background: 'var(--bg-card)', border: '1px solid var(--border-secondary)', borderRadius: 16, transition: 'all 0.25s', boxShadow: 'var(--shadow-sm)' },
    featureIcon: { width: 44, height: 44, borderRadius: 12, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', marginBottom: 16 },
    featureTitle: { fontSize: '1.0625rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 },
    featureDesc: { fontSize: '0.875rem', color: 'var(--text-tertiary)', lineHeight: 1.6 },
    footer: { borderTop: '1px solid var(--border-secondary)', padding: 24, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.8125rem' },
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <Link to="/" style={s.logo}>
          <div style={s.logoIcon}><HiCode style={{ width: 20, height: 20, color: '#fff' }} /></div>
          <span style={s.logoText}>Live Interview</span>
        </Link>
        <div style={s.navRight}>
          <button style={s.themeBtn} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <HiSun style={{ width: 18, height: 18 }} /> : <HiMoon style={{ width: 18, height: 18 }} />}
          </button>
          {user ? (
            <Link to="/dashboard" style={{ ...s.navLink, background: '#1a73e8', color: '#fff' }}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login" style={{ ...s.navLink, color: 'var(--text-secondary)' }}>Sign In</Link>
              <Link to="/signup" style={{ ...s.navLink, background: '#1a73e8', color: '#fff' }}>Get Started</Link>
            </>
          )}
        </div>
      </nav>

      <section style={s.hero}>
        <div style={s.badge}>
          <span style={s.dot} />
          Live Collaborative Interviews
        </div>
        <h1 style={s.h1}>
          Interview smarter.<br />
          <span style={s.h1Accent}>Code together.</span>
        </h1>
        <p style={s.sub}>
          A modern platform for live coding interviews with video, real-time collaboration, code execution, and instant feedback — all in one place.
        </p>
        <div style={s.ctas}>
          <Link to={user ? '/dashboard' : '/signup'} style={s.primaryBtn}>Start Interview</Link>
          <Link to={user ? '/dashboard' : '/login'} style={s.secondaryBtn}>Sign In</Link>
        </div>
      </section>

      <section style={s.features}>
        {features.map((f, i) => (
          <div key={i} style={s.featureCard}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
            <div style={s.featureIcon}>{f.icon}</div>
            <h3 style={s.featureTitle}>{f.title}</h3>
            <p style={s.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </section>

      <footer style={s.footer}>© 2026 Live Interview. Built for modern technical interviews.</footer>
    </div>
  );
}
