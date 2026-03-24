import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';

export default function InterviewControls({ roomId, isCreator }) {
  const { endSession, socket, roomUsers } = useRoomStore();
  const user = useAuthStore((s) => s.user);
  const { theme, setTheme } = useThemeStore();
  const navigate = useNavigate();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h > 0 ? h.toString().padStart(2, '0') + ':' : ''}${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const [confirmEnd, setConfirmEnd] = useState(false);

  const handleEnd = () => {
    if (!confirmEnd) {
      setConfirmEnd(true);
      // Auto-reset after 3 seconds
      setTimeout(() => setConfirmEnd(false), 3000);
      return;
    }
    // Second click — actually end
    const currentSocket = useRoomStore.getState().socket;
    if (currentSocket && currentSocket.connected) {
      currentSocket.emit('end-session', { roomId });
    }
    navigate('/dashboard');
  };
  const handleLeave = () => navigate('/dashboard');

  const muteCandidate = (targetSocketId) => {
    if (socket) socket.emit('mute-candidate', { roomId, targetSocketId });
  };

  const s = {
    bar: {
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '8px 16px', background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border-primary)',
    },
    timer: {
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 8,
      background: 'var(--bg-tertiary)', border: '1px solid var(--border-secondary)',
    },
    timerIcon: { width: 14, height: 14, color: 'var(--accent)' },
    timerText: { fontSize: '0.8125rem', fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, color: 'var(--text-primary)', minWidth: 48 },
    users: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-tertiary)' },
    dot: { width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', animation: 'fadeIn 1s ease infinite alternate' },
    spacer: { flex: 1 },
    themeBtn: {
      width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-primary)',
      background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', color: 'var(--text-secondary)',
    },
    muteBtn: {
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
      background: 'var(--yellow-soft)', color: 'var(--yellow)',
      fontSize: '0.75rem', fontWeight: 500, transition: 'all 0.2s',
    },
    endBtn: {
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '5px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
      background: 'var(--red-soft)', color: 'var(--red)',
      fontSize: '0.75rem', fontWeight: 600, transition: 'all 0.2s',
    },
    leaveBtn: {
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '5px 12px', borderRadius: 8,
      border: '1px solid var(--border-primary)', background: 'transparent',
      color: 'var(--text-tertiary)', cursor: 'pointer',
      fontSize: '0.75rem', fontWeight: 500, transition: 'all 0.2s',
    },
  };

  return (
    <div style={s.bar}>
      {/* Timer */}
      <div style={s.timer}>
        <svg style={s.timerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
        </svg>
        <span style={s.timerText}>{formatTime(elapsed)}</span>
      </div>

      {/* Users */}
      <div style={s.users}>
        <span style={s.dot} />
        {roomUsers.length} connected
      </div>

      <div style={s.spacer} />

      {/* Theme toggle */}
      <button style={s.themeBtn} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle theme">
        {theme === 'dark' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" /></svg>
        )}
      </button>

      {/* Interviewer controls */}
      {isCreator && user?.role === 'interviewer' && (
        <>
          {roomUsers.filter(u => u.userId !== user?.id).map(u => (
            <button key={u.socketId} onClick={() => muteCandidate(u.socketId)} title={`Mute ${u.userName}`} style={s.muteBtn}>
              🔇 Mute {u.userName}
            </button>
          ))}
          <button onClick={handleEnd} style={{ ...s.endBtn, background: confirmEnd ? '#ea4335' : 'var(--red-soft)', color: confirmEnd ? '#fff' : 'var(--red)' }}>
            {confirmEnd ? '⚠ Click again to end' : '■ End Session'}
          </button>
        </>
      )}

      <button onClick={handleLeave} style={s.leaveBtn}>
        ← Leave
      </button>
    </div>
  );
}
