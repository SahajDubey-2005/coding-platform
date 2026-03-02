import React, { useState } from 'react';
import Editor from '@monaco-editor/react';

export default function CodeEditor({ initialLanguage = 'cpp', initialCode = '// write your solution here', onRun, onSubmit, submitting = false }) {
  const [language, setLanguage] = useState(initialLanguage);
  const [code, setCode] = useState(initialCode);

  function handleRun() {
    if (onRun) onRun({ language, code });
  }

  function handleSubmit() {
    if (onSubmit) onSubmit({ language, code });
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' }}>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} style={selectStyle}>
          <option value="cpp">C++</option>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
        </select>
        <button onClick={handleRun} style={runBtn}>Run</button>
        <button onClick={handleSubmit} style={submitBtn} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</button>
      </div>

      <div style={{ height: 360, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.03)' }}>
        <Editor
          height="100%"
          defaultLanguage={language}
          language={language}
          value={code}
          onChange={(val) => setCode(val || '')}
          options={{ automaticLayout: true, minimap: { enabled: false }, fontSize: 14 }}
        />
      </div>
    </div>
  );
}

const selectStyle = { background: '#ffffff', color: '#1a1a1a', padding: '6px 8px', borderRadius: 6, border: '1px solid rgba(168,85,247,0.2)' };
const runBtn = { padding: '6px 10px', borderRadius: 6, border: 'none', background: 'transparent', color: '#a855f7', cursor: 'pointer' };
const submitBtn = { padding: '6px 10px', borderRadius: 6, border: 'none', background: '#a855f7', color: '#fff', cursor: 'pointer' };
