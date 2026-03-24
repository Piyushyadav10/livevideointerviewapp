import React, { useCallback } from 'react';
import Editor from '@monaco-editor/react';
import useRoomStore from '../store/roomStore';
import useThemeStore from '../store/themeStore';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
];

export default function CodeEditor({ roomId }) {
  const { code, language, sendCode, sendLanguage } = useRoomStore();
  const theme = useThemeStore((s) => s.theme);

  const handleChange = useCallback((value) => {
    sendCode(roomId, value || '');
  }, [roomId, sendCode]);

  const handleLanguage = useCallback((e) => {
    sendLanguage(roomId, e.target.value);
  }, [roomId, sendLanguage]);

  const s = {
    wrapper: { height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' },
    header: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 12px', borderBottom: '1px solid var(--border-primary)',
      background: 'var(--bg-card)',
    },
    fileTab: {
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '4px 12px', borderRadius: 6,
      background: 'var(--bg-tertiary)', fontSize: '0.8125rem', fontWeight: 500,
      color: 'var(--text-primary)',
    },
    dot: (color) => ({ width: 8, height: 8, borderRadius: '50%', background: color }),
    select: {
      padding: '5px 10px', borderRadius: 8, border: '1px solid var(--border-primary)',
      background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.8125rem',
      fontWeight: 500, outline: 'none', cursor: 'pointer',
    },
    editor: { flex: 1, overflow: 'hidden' },
  };

  const getFileName = () => {
    switch (language) {
      case 'javascript': return 'main.js';
      case 'python': return 'main.py';
      case 'java': return 'Main.java';
      case 'cpp': return 'main.cpp';
      default: return 'editor';
    }
  };

  return (
    <div style={s.wrapper}>
      <div style={s.header}>
        <div style={s.fileTab}>
          <span style={s.dot('#34a853')} /> <span style={s.dot('#fbbc04')} /> <span style={s.dot('#ea4335')} />
          <span style={{ marginLeft: 4 }}>{getFileName()}</span>
        </div>
        <select value={language} onChange={handleLanguage} style={s.select}>
          {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
      </div>
      <div style={s.editor}>
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={handleChange}
          theme={theme === 'dark' ? 'vs-dark' : 'vs'}
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineHeight: 22,
            padding: { top: 12 },
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
