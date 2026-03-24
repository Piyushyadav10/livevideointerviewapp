import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Split from 'react-split';
import useAuthStore from '../store/authStore';
import useRoomStore from '../store/roomStore';
import VideoPanel from '../components/VideoPanel';
import CodeEditor from '../components/CodeEditor';
import ChatPanel from '../components/ChatPanel';
import OutputConsole from '../components/OutputConsole';
import InterviewControls from '../components/InterviewControls';

export default function Room() {
  const { roomId } = useParams();
  const { user, token } = useAuthStore();
  const { connect, joinRoom, disconnect } = useRoomStore();
  const navigate = useNavigate();
  const [roomData, setRoomData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        await fetch(`/api/rooms/${roomId}/join`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const res = await fetch(`/api/rooms/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Room not found');
        const data = await res.json();
        setRoomData(data);
        connect();
        setTimeout(() => joinRoom(roomId, user.id, user.name), 500);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
    return () => disconnect();
  }, [roomId]);

  useEffect(() => {
    const { socket } = useRoomStore.getState();
    if (!socket) return;
    const handler = () => {
      alert('The interview session has ended.');
      navigate('/dashboard');
    };
    socket.on('session-ended', handler);
    return () => socket.off('session-ended', handler);
  }, [useRoomStore.getState().socket]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          <div style={{
            width: 24, height: 24, border: '3px solid var(--border-primary)',
            borderTopColor: 'var(--accent)', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          Joining room...
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Room Not Found</h2>
          <p style={{ color: 'var(--text-tertiary)', marginBottom: 24 }}>{error}</p>
          <button onClick={() => navigate('/dashboard')} style={{
            padding: '10px 24px', background: '#1a73e8', color: '#fff',
            border: 'none', borderRadius: 10, fontWeight: 600, cursor: 'pointer',
          }}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const creatorId = roomData?.createdBy?._id || roomData?.createdBy;
  const isCreator = String(creatorId) === String(user?.id);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', overflow: 'hidden' }}>
      <InterviewControls roomId={roomId} isCreator={isCreator} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Split
          className="flex h-full"
          sizes={[30, 70]}
          minSize={260}
          gutterSize={4}
          direction="horizontal"
          style={{ display: 'flex', height: '100%' }}
        >
          <div style={{ height: '100%', overflow: 'hidden' }}>
            <Split
              className="flex flex-col h-full"
              sizes={[50, 50]}
              minSize={100}
              gutterSize={4}
              direction="vertical"
              style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
            >
              <div style={{ overflow: 'hidden' }}>
                <VideoPanel roomId={roomId} />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <ChatPanel roomId={roomId} />
              </div>
            </Split>
          </div>
          <div style={{ height: '100%', overflow: 'hidden' }}>
            <Split
              className="flex flex-col h-full"
              sizes={[65, 35]}
              minSize={80}
              gutterSize={4}
              direction="vertical"
              style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
            >
              <div style={{ overflow: 'hidden' }}>
                <CodeEditor roomId={roomId} />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <OutputConsole roomId={roomId} />
              </div>
            </Split>
          </div>
        </Split>
      </div>
    </div>
  );
}
