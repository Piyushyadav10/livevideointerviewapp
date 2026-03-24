import React, { useState } from 'react';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';

export default function OutputConsole({ roomId }) {
  const { code, language } = useRoomStore();
  const { token } = useAuthStore();
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [stdin, setStdin] = useState('');

  const runCode = async () => {
    setRunning(true);
    setOutput('Running...');
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code, language, stdin }),
      });
      const data = await res.json();
      if (data.error) {
        setOutput(`Error:\n${data.error}`);
      } else {
        setOutput(data.output || '(No output)');
      }
    } catch (err) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  const s = {
    wrapper: { height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' },
    header: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 12px', borderBottom: '1px solid var(--border-primary)',
      background: 'var(--bg-card)',
    },
    title: { fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' },
    headerRight: { display: 'flex', alignItems: 'center', gap: 8 },
    stdinLabel: { fontSize: '0.75rem', color: 'var(--text-tertiary)' },
    stdinInput: {
      width: 100, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border-primary)',
      background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.75rem', outline: 'none',
    },
    runBtn: {
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
      background: '#34a853', color: '#fff', fontSize: '0.8125rem', fontWeight: 600,
      opacity: running ? 0.6 : 1, transition: 'opacity 0.2s',
    },
    output: {
      flex: 1, overflow: 'auto', padding: 16,
      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
      fontSize: '0.8125rem', lineHeight: 1.6,
      color: output.startsWith('Error') ? 'var(--red)' : 'var(--text-primary)',
      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    },
    placeholder: { color: 'var(--text-tertiary)', fontStyle: 'italic' },
  };

  return (
    <div style={s.wrapper}>
      <div style={s.header}>
        <span style={s.title}>Console</span>
        <div style={s.headerRight}>
          <span style={s.stdinLabel}>stdin</span>
          <input value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="input..." style={s.stdinInput} />
          <button onClick={runCode} disabled={running} style={s.runBtn}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            {running ? 'Running...' : 'Run Code'}
          </button>
        </div>
      </div>
      <div style={s.output}>
        {output || <span style={s.placeholder}>Click "Run Code" to execute your code</span>}
      </div>
    </div>
  );
}
