import React, { useState, useRef, useEffect } from 'react';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';

export default function ChatPanel({ roomId }) {
  const { messages, sendMessage } = useRoomStore();
  const user = useAuthStore((s) => s.user);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(roomId, user.id, user.name, text.trim());
    setText('');
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const s = {
    wrapper: { height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' },
    header: { padding: '10px 16px', borderBottom: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' },
    count: { fontSize: '0.75rem', color: 'var(--text-tertiary)' },
    messages: { flex: 1, overflowY: 'auto', padding: '12px 12px', display: 'flex', flexDirection: 'column', gap: 8 },
    empty: { textAlign: 'center', padding: '40px 16px', color: 'var(--text-tertiary)', fontSize: '0.8125rem' },
    systemMsg: { textAlign: 'center', padding: '4px 0' },
    systemText: { fontSize: '0.7rem', color: 'var(--text-tertiary)', background: 'var(--bg-tertiary)', padding: '3px 12px', borderRadius: 999 },
    msgRow: (own) => ({ display: 'flex', flexDirection: 'column', alignItems: own ? 'flex-end' : 'flex-start' }),
    bubble: (own) => ({
      maxWidth: '85%', padding: '8px 14px', borderRadius: 16, fontSize: '0.8125rem', lineHeight: 1.5,
      background: own ? '#1a73e8' : 'var(--bg-tertiary)',
      color: own ? '#fff' : 'var(--text-primary)',
      borderBottomRightRadius: own ? 4 : 16,
      borderBottomLeftRadius: own ? 16 : 4,
    }),
    senderName: { fontSize: '0.7rem', fontWeight: 600, color: 'var(--accent)', marginBottom: 2 },
    time: { fontSize: '0.65rem', color: 'var(--text-tertiary)', marginTop: 3, padding: '0 4px' },
    form: { padding: '10px 12px', borderTop: '1px solid var(--border-primary)' },
    formInner: { display: 'flex', gap: 8 },
    input: {
      flex: 1, padding: '10px 14px', background: 'var(--bg-input)', border: '1px solid var(--border-primary)',
      borderRadius: 10, color: 'var(--text-primary)', fontSize: '0.8125rem', outline: 'none',
    },
    sendBtn: {
      width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer',
      background: '#1a73e8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: text.trim() ? 1 : 0.4, transition: 'opacity 0.2s',
    },
  };

  return (
    <div style={s.wrapper}>
      <div style={s.header}>
        <span style={s.title}>Chat</span>
        <span style={s.count}>{messages.length} messages</span>
      </div>

      <div style={s.messages}>
        {messages.length === 0 && <div style={s.empty}>No messages yet. Say hello! 👋</div>}
        {messages.map((msg, i) => (
          msg.sender === 'system' ? (
            <div key={i} style={s.systemMsg}>
              <span style={s.systemText}>{msg.text}</span>
            </div>
          ) : (
            <div key={i} style={s.msgRow(msg.sender === user?.id)}>
              <div style={s.bubble(msg.sender === user?.id)}>
                {msg.sender !== user?.id && <div style={s.senderName}>{msg.senderName}</div>}
                <p style={{ margin: 0 }}>{msg.text}</p>
              </div>
              <span style={s.time}>{formatTime(msg.timestamp)}</span>
            </div>
          )
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} style={s.form}>
        <div style={s.formInner}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..."
            style={s.input} />
          <button type="submit" disabled={!text.trim()} style={s.sendBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
