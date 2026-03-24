import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiCode, HiPlus, HiTrash, HiLogout, HiUsers, HiClock, HiSearch, HiSun, HiMoon, HiVideoCamera, HiLink, HiCheck, HiX } from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';

export default function Dashboard() {
  const { user, token, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);
  const [joinId, setJoinId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | pending | selected | rejected
  const navigate = useNavigate();

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/rooms', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setRooms(await res.json());
    } catch {}
  };

  useEffect(() => { fetchRooms(); }, []);

  const createRoom = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        setTitle('');
        setShowModal(false);
        fetchRooms();
      }
    } catch {} finally { setLoading(false); }
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await fetch(`/api/rooms/${roomId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      fetchRooms();
    } catch {}
  };

  const updateDecision = async (roomId, decision) => {
    try {
      await fetch(`/api/rooms/${roomId}/decision`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision }),
      });
      fetchRooms();
    } catch {}
  };

  const copyLink = (roomId) => {
    navigator.clipboard.writeText(`${window.location.origin}/room/${roomId}`);
    setCopied(roomId);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (joinId.trim()) navigate(`/room/${joinId.trim()}`);
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const filteredRooms = rooms.filter(r =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (filter === 'all' || (r.decision || 'pending') === filter)
  );

  const counts = {
    all: rooms.length,
    pending: rooms.filter(r => (r.decision || 'pending') === 'pending').length,
    selected: rooms.filter(r => r.decision === 'selected').length,
    rejected: rooms.filter(r => r.decision === 'rejected').length,
  };

  const s = {
    page: { minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 0.3s ease' },
    nav: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 24px', borderBottom: '1px solid var(--border-primary)',
      background: 'var(--bg-secondary)', position: 'sticky', top: 0, zIndex: 40,
      transition: 'all 0.3s ease',
    },
    logo: { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' },
    logoIcon: {
      width: 36, height: 36,
      background: 'linear-gradient(135deg, #1a73e8, #4285f4)',
      borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
    logoText: { fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' },
    navRight: { display: 'flex', alignItems: 'center', gap: 8 },
    themeBtn: {
      width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--border-primary)',
      background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', color: 'var(--text-secondary)', transition: 'all 0.2s',
    },
    avatar: {
      width: 34, height: 34, borderRadius: '50%',
      background: 'linear-gradient(135deg, #1a73e8, #4285f4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.875rem', fontWeight: 600, color: '#fff',
    },
    userName: { fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginLeft: 4 },
    roleBadge: {
      fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20,
      background: 'var(--accent-soft)', color: 'var(--accent)',
      fontWeight: 500, textTransform: 'capitalize',
    },
    logoutBtn: {
      background: 'none', border: 'none', cursor: 'pointer',
      color: 'var(--text-tertiary)', display: 'flex', padding: 6,
      borderRadius: 6, transition: 'color 0.2s',
    },
    content: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
    heroSection: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '48px 40px', borderRadius: 16,
      background: 'var(--bg-card)', border: '1px solid var(--border-secondary)',
      boxShadow: 'var(--shadow-sm)', marginBottom: 32, transition: 'all 0.3s ease',
    },
    heroLeft: { flex: 1, maxWidth: 480 },
    heroTitle: { fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: 12 },
    heroSub: { fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 28 },
    heroActions: { display: 'flex', gap: 12, flexWrap: 'wrap' },
    newMeetingBtn: {
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '12px 24px', borderRadius: 999, background: '#1a73e8', color: '#fff',
      border: 'none', fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer',
      boxShadow: '0 2px 8px rgba(26,115,232,0.3)', transition: 'all 0.2s',
    },
    joinForm: { display: 'flex', gap: 8 },
    joinInput: {
      padding: '12px 16px', borderRadius: 999, border: '1px solid var(--border-primary)',
      background: 'var(--bg-input)', color: 'var(--text-primary)',
      fontSize: '0.875rem', width: 220, outline: 'none', transition: 'all 0.2s',
    },
    joinBtn: {
      padding: '12px 20px', borderRadius: 999, border: '1px solid var(--border-primary)',
      background: 'transparent', color: 'var(--accent)', fontSize: '0.875rem',
      fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
    },
    heroRight: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' },
    heroIllustration: {
      width: 280, height: 200, borderRadius: 20,
      background: 'linear-gradient(135deg, var(--accent-soft), var(--green-soft))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: '1px solid var(--border-secondary)',
    },

    // Filter tabs
    filterRow: {
      display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20, flexWrap: 'wrap',
    },
    filterTab: (active) => ({
      padding: '6px 16px', borderRadius: 999, border: '1px solid',
      borderColor: active ? 'var(--accent)' : 'var(--border-primary)',
      background: active ? 'var(--accent-soft)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text-tertiary)',
      fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
    }),
    filterCount: {
      fontSize: '0.7rem', fontWeight: 600, marginLeft: 4,
      padding: '1px 6px', borderRadius: 999, background: 'var(--bg-tertiary)',
    },

    sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    sectionTitle: { fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' },
    searchBox: {
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 16px', borderRadius: 999,
      border: '1px solid var(--border-primary)', background: 'var(--bg-input)',
    },
    searchInput: {
      border: 'none', background: 'transparent', outline: 'none',
      color: 'var(--text-primary)', fontSize: '0.875rem', width: 180,
    },

    roomGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 },

    roomCard: {
      background: 'var(--bg-card)', border: '1px solid var(--border-secondary)',
      borderRadius: 16, overflow: 'hidden', transition: 'all 0.25s ease',
      boxShadow: 'var(--shadow-sm)',
    },
    cardHeader: { padding: '20px 20px 12px' },
    cardTitleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    cardTitle: {
      fontSize: '1.0625rem', fontWeight: 600, color: 'var(--text-primary)',
      lineHeight: 1.3, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    },
    statusDot: (status) => ({
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: '0.75rem', fontWeight: 500, padding: '3px 10px',
      borderRadius: 999, textTransform: 'capitalize',
      ...(status === 'active' ? { background: 'var(--green-soft)', color: 'var(--green)' } :
        status === 'ended' ? { background: 'var(--red-soft)', color: 'var(--red)' } :
        { background: 'var(--yellow-soft)', color: 'var(--yellow)' }),
    }),
    cardMeta: { display: 'flex', gap: 16, fontSize: '0.8125rem', color: 'var(--text-tertiary)' },
    cardMetaItem: { display: 'flex', alignItems: 'center', gap: 4 },

    // Decision row
    decisionRow: {
      display: 'flex', alignItems: 'center', gap: 6, marginTop: 14,
    },
    decisionBadge: (decision) => ({
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '4px 12px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600,
      ...(decision === 'selected'
        ? { background: 'var(--green-soft)', color: 'var(--green)', border: '1px solid var(--green)' }
        : decision === 'rejected'
        ? { background: 'var(--red-soft)', color: 'var(--red)', border: '1px solid var(--red)' }
        : { background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)', border: '1px solid var(--border-primary)' }),
    }),
    selectBtn: (active) => ({
      width: 32, height: 32, borderRadius: 8, border: '1px solid',
      borderColor: active ? 'var(--green)' : 'var(--border-primary)',
      background: active ? 'var(--green-soft)' : 'transparent',
      color: active ? 'var(--green)' : 'var(--text-tertiary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', transition: 'all 0.2s',
    }),
    rejectBtn: (active) => ({
      width: 32, height: 32, borderRadius: 8, border: '1px solid',
      borderColor: active ? 'var(--red)' : 'var(--border-primary)',
      background: active ? 'var(--red-soft)' : 'transparent',
      color: active ? 'var(--red)' : 'var(--text-tertiary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', transition: 'all 0.2s',
    }),

    cardActions: { display: 'flex', borderTop: '1px solid var(--border-secondary)' },
    cardActionBtn: (isMain) => ({
      flex: isMain ? 2 : 1,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      padding: '12px 0', border: 'none',
      background: isMain ? 'var(--accent-soft)' : 'transparent',
      color: isMain ? 'var(--accent)' : 'var(--text-tertiary)',
      fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer',
      transition: 'all 0.2s', textDecoration: 'none',
      borderRight: isMain ? 'none' : '1px solid var(--border-secondary)',
    }),

    emptyState: { textAlign: 'center', padding: '64px 20px' },
    emptyIcon: {
      width: 80, height: 80, borderRadius: 20, background: 'var(--bg-tertiary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      margin: '0 auto 20px',
    },
    emptyTitle: { fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 },
    emptyText: { fontSize: '0.9rem', color: 'var(--text-tertiary)', marginBottom: 24 },

    modalOverlay: {
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-overlay)', backdropFilter: 'blur(4px)',
    },
    modalCard: {
      background: 'var(--bg-modal)', border: '1px solid var(--border-primary)',
      borderRadius: 16, padding: 28, width: '100%', maxWidth: 440,
      boxShadow: 'var(--shadow-lg)', animation: 'scaleIn 0.25s ease-out',
    },
    modalTitle: { fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 },
    modalSub: { color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: 24 },
    modalInput: {
      width: '100%', padding: '12px 16px',
      background: 'var(--bg-input)', border: '1px solid var(--border-primary)',
      borderRadius: 12, color: 'var(--text-primary)',
      fontSize: '0.9375rem', outline: 'none', marginBottom: 20,
      boxSizing: 'border-box', transition: 'border-color 0.2s',
    },
    modalActions: { display: 'flex', justifyContent: 'flex-end', gap: 10 },
    cancelBtn: {
      padding: '10px 20px', borderRadius: 999,
      border: '1px solid var(--border-primary)', background: 'transparent',
      color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500,
      cursor: 'pointer',
    },
    submitBtn: {
      padding: '10px 24px', borderRadius: 999, border: 'none',
      background: '#1a73e8', color: '#fff', fontSize: '0.875rem',
      fontWeight: 600, cursor: 'pointer', opacity: loading ? 0.6 : 1,
    },
  };

  return (
    <div style={s.page}>
      {/* Navbar */}
      <nav style={s.nav}>
        <Link to="/" style={s.logo}>
          <div style={s.logoIcon}>
            <HiCode style={{ width: 20, height: 20, color: '#fff' }} />
          </div>
          <span style={s.logoText}>Live Interview</span>
        </Link>
        <div style={s.navRight}>
          <button style={s.themeBtn} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle theme">
            {theme === 'dark' ? <HiSun style={{ width: 18, height: 18 }} /> : <HiMoon style={{ width: 18, height: 18 }} />}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
            <div style={s.avatar}>{user?.name?.charAt(0)?.toUpperCase()}</div>
            <span style={s.userName}>{user?.name}</span>
            <span style={s.roleBadge}>{user?.role}</span>
          </div>
          <button style={s.logoutBtn} onClick={logout} title="Sign out">
            <HiLogout style={{ width: 18, height: 18 }} />
          </button>
        </div>
      </nav>

      <div style={s.content}>
        {/* Hero */}
        <div style={s.heroSection}>
          <div style={s.heroLeft}>
            <h1 style={s.heroTitle}>Premium video interviews for everyone</h1>
            <p style={s.heroSub}>Start or join an interview room with live code collaboration, video chat, and instant code execution.</p>
            <div style={s.heroActions}>
              <button style={s.newMeetingBtn} onClick={() => setShowModal(true)}>
                <HiVideoCamera style={{ width: 20, height: 20 }} /> New Interview
              </button>
              <form onSubmit={handleJoin} style={s.joinForm}>
                <input value={joinId} onChange={(e) => setJoinId(e.target.value)}
                  placeholder="Enter a room code" style={s.joinInput} />
                <button type="submit" style={{ ...s.joinBtn, opacity: joinId.trim() ? 1 : 0.5 }}>Join</button>
              </form>
            </div>
          </div>
          <div style={s.heroRight}>
            <div style={s.heroIllustration}>
              <HiVideoCamera style={{ width: 64, height: 64, color: 'var(--accent)', opacity: 0.4 }} />
            </div>
          </div>
        </div>

        {/* Section header */}
        <div style={s.sectionHeader}>
          <h2 style={s.sectionTitle}>Your Rooms</h2>
          {rooms.length > 0 && (
            <div style={s.searchBox}>
              <HiSearch style={{ width: 16, height: 16, color: 'var(--text-tertiary)' }} />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rooms..." style={s.searchInput} />
            </div>
          )}
        </div>

        {/* Filter tabs */}
        {rooms.length > 0 && (
          <div style={s.filterRow}>
            {['all', 'pending', 'selected', 'rejected'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={s.filterTab(filter === f)}>
                {f === 'all' ? '📋 All' : f === 'pending' ? '⏳ Pending' : f === 'selected' ? '✅ Selected' : '❌ Rejected'}
                <span style={s.filterCount}>{counts[f]}</span>
              </button>
            ))}
          </div>
        )}

        {/* Room cards */}
        {filteredRooms.length === 0 ? (
          <div style={s.emptyState} className="animate-fade-in">
            <div style={s.emptyIcon}>
              <HiVideoCamera style={{ width: 40, height: 40, color: 'var(--text-tertiary)' }} />
            </div>
            <h3 style={s.emptyTitle}>{rooms.length === 0 ? 'No rooms yet' : 'No matching rooms'}</h3>
            <p style={s.emptyText}>
              {rooms.length === 0 ? 'Create your first interview session to get started' : 'Try a different search or filter'}
            </p>
            {rooms.length === 0 && (
              <button onClick={() => setShowModal(true)} style={s.newMeetingBtn}>
                <HiPlus style={{ width: 18, height: 18 }} /> Create Room
              </button>
            )}
          </div>
        ) : (
          <div style={s.roomGrid}>
            {filteredRooms.map((room) => {
              const dec = room.decision || 'pending';
              return (
                <div key={room._id} style={s.roomCard}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.borderColor = 'var(--accent-border)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.borderColor = 'var(--border-secondary)'; }}>
                  <div style={s.cardHeader}>
                    <div style={s.cardTitleRow}>
                      <span style={s.cardTitle}>{room.title}</span>
                      <span style={s.statusDot(room.status)}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%',
                          background: room.status === 'active' ? 'var(--green)' : room.status === 'ended' ? 'var(--red)' : 'var(--yellow)' }} />
                        {room.status}
                      </span>
                    </div>
                    <div style={s.cardMeta}>
                      <span style={s.cardMetaItem}>
                        <HiClock style={{ width: 14, height: 14 }} />
                        {formatDate(room.createdAt)} · {formatTime(room.createdAt)}
                      </span>
                      <span style={s.cardMetaItem}>
                        <HiUsers style={{ width: 14, height: 14 }} />
                        {room.participants?.length || 0} joined
                      </span>
                    </div>

                    {/* Decision Row */}
                    <div style={s.decisionRow}>
                      <span style={s.decisionBadge(dec)}>
                        {dec === 'selected' ? '✅ Selected' : dec === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
                      </span>
                      <div style={{ flex: 1 }} />
                      <button
                        onClick={() => updateDecision(room.roomId, dec === 'selected' ? 'pending' : 'selected')}
                        style={s.selectBtn(dec === 'selected')}
                        title="Mark as Selected"
                      >
                        <HiCheck style={{ width: 18, height: 18 }} />
                      </button>
                      <button
                        onClick={() => updateDecision(room.roomId, dec === 'rejected' ? 'pending' : 'rejected')}
                        style={s.rejectBtn(dec === 'rejected')}
                        title="Mark as Rejected"
                      >
                        <HiX style={{ width: 18, height: 18 }} />
                      </button>
                    </div>
                  </div>

                  <div style={s.cardActions}>
                    <Link to={`/room/${room.roomId}`}
                      style={s.cardActionBtn(true)}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent-soft)'; e.currentTarget.style.color = 'var(--accent)'; }}>
                      <HiVideoCamera style={{ width: 16, height: 16 }} /> Open Room
                    </Link>
                    <button onClick={() => copyLink(room.roomId)}
                      style={s.cardActionBtn(false)}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <HiLink style={{ width: 14, height: 14 }} />
                      {copied === room.roomId ? 'Copied!' : 'Share'}
                    </button>
                    <button onClick={() => deleteRoom(room.roomId)}
                      style={{ ...s.cardActionBtn(false), borderRight: 'none', color: 'var(--red)' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--red-soft)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <HiTrash style={{ width: 14, height: 14 }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={s.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={s.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={s.modalTitle}>New interview session</h3>
            <p style={s.modalSub}>Give your session a name to get started</p>
            <form onSubmit={createRoom}>
              <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus required
                placeholder="e.g., Frontend Developer Interview" style={s.modalInput} />
              <div style={s.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} style={s.cancelBtn}>Cancel</button>
                <button type="submit" disabled={loading} style={s.submitBtn}>
                  {loading ? 'Creating...' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
