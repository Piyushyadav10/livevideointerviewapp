import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiCode, HiEye, HiEyeOff } from 'react-icons/hi';
import useAuthStore from '../store/authStore';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('candidate');
  const [showPw, setShowPw] = useState(false);
  const { signup, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await signup(name, email, password, role);
    if (ok) navigate('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '28rem' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2.5rem', textDecoration: 'none' }}>
          <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HiCode style={{ width: 24, height: 24, color: 'white' }} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', letterSpacing: '-0.025em' }}>CodePair</span>
        </Link>

        {/* Card */}
        <div style={{ background: '#12131f', border: '1px solid rgba(55,55,75,0.6)', borderRadius: 16, padding: '2rem', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', marginBottom: 4 }}>Create an account</h2>
          <p style={{ color: '#6b7280', marginBottom: '2rem', fontSize: '0.875rem' }}>Join CodePair and start interviewing</p>

          {error && (
            <div style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#f87171', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{error}</span>
              <button onClick={clearError} style={{ background: 'none', border: 'none', color: '#f8717199', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#9ca3af', marginBottom: 8 }}>Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="John Doe"
                style={{ width: '100%', padding: '0.75rem 1rem', background: '#0d0e1a', border: '1px solid #1f2937', borderRadius: 12, color: 'white', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>

            {/* Email */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#9ca3af', marginBottom: 8 }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com"
                style={{ width: '100%', padding: '0.75rem 1rem', background: '#0d0e1a', border: '1px solid #1f2937', borderRadius: 12, color: 'white', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#9ca3af', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Min 6 characters" minLength={6}
                  style={{ width: '100%', padding: '0.75rem 1rem', paddingRight: '2.75rem', background: '#0d0e1a', border: '1px solid #1f2937', borderRadius: 12, color: 'white', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', padding: 0, display: 'flex' }}>
                  {showPw ? <HiEyeOff style={{ width: 20, height: 20 }} /> : <HiEye style={{ width: 20, height: 20 }} />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#9ca3af', marginBottom: 8 }}>I am an</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {['interviewer', 'candidate'].map((r) => (
                  <button key={r} type="button" onClick={() => setRole(r)}
                    style={{
                      padding: '0.75rem', borderRadius: 12, fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize',
                      cursor: 'pointer', transition: 'all 0.2s',
                      background: role === r ? 'rgba(139,92,246,0.1)' : '#0d0e1a',
                      border: `1px solid ${role === r ? 'rgba(139,92,246,0.4)' : '#1f2937'}`,
                      color: role === r ? '#a78bfa' : '#6b7280',
                    }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{
                width: '100%', padding: '0.75rem', background: 'linear-gradient(to right, #7c3aed, #9333ea)',
                color: 'white', borderRadius: 12, fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: 'pointer',
                opacity: loading ? 0.5 : 1, boxShadow: '0 10px 25px rgba(124,58,237,0.2)',
              }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.875rem', marginTop: '1.5rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#a78bfa', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
