import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';

/**
 * CodeReplay - Replay code execution step by step
 * Shows timeline, play/pause, current line highlighting, variable state
 */
export default function CodeReplay({ 
  executionTrace = [], 
  code = '', 
  language = 'cpp' 
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const currentState = executionTrace[currentStep] || {};
  const { line, variables = {}, output = '' } = currentState;

  // Auto-play: advance step every interval based on speed
  useEffect(() => {
    if (!isPlaying || currentStep >= executionTrace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const interval = setInterval(() => {
      setCurrentStep(prev => prev + 1);
    }, 1000 / speed);
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, executionTrace.length, speed]);

  function handlePlayPause() {
    setIsPlaying(!isPlaying);
  }

  function handleReset() {
    setCurrentStep(0);
    setIsPlaying(false);
  }

  function handleSliderChange(e) {
    setCurrentStep(Number(e.target.value));
    setIsPlaying(false);
  }

  return (
    <div style={containerStyle}>
      <h3>Code Replay</h3>

      {/* Timeline Controls */}
      <div style={controlsStyle}>
        <button onClick={handlePlayPause} style={btnStyle}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button onClick={handleReset} style={btnStyle}>
          ⏮ Reset
        </button>

        <input
          type="range"
          min="0"
          max={executionTrace.length - 1}
          value={currentStep}
          onChange={handleSliderChange}
          style={sliderStyle}
        />
        <span style={stepCountStyle}>
          Step {currentStep + 1} / {executionTrace.length}
        </span>

        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} style={selectStyle}>
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
        </select>
      </div>

      {/* Code Editor with Highlighting */}
      <div style={editorContainerStyle}>
        <Editor
          height="300px"
          language={language}
          value={code}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            decorationsOverviewRulerLane: 'right'
          }}
          beforeMount={(monaco) => {
            // Highlight current line
            const decorations = [
              {
                range: new monaco.Range(line || 1, 1, line || 1, 1),
                options: {
                  isWholeLine: true,
                  className: 'current-line',
                  glyphMarginClassName: 'current-line-glyph',
                  backgroundColor: 'rgba(168,85,247,0.15)',
                  glyphMarginBackgroundColor: '#a855f7'
                }
              }
            ];
          }}
        />
      </div>

      {/* Variables State */}
      <div style={stateContainerStyle}>
        <h4>Variables at Step {currentStep + 1}</h4>
        <div style={variablesStyle}>
          {Object.entries(variables).length > 0 ? (
            Object.entries(variables).map(([key, val]) => (
              <div key={key} style={variableItemStyle}>
                <span style={{fontWeight:600}}>{key}:</span>
                <span style={{color:'#a855f7'}}>{JSON.stringify(val)}</span>
              </div>
            ))
          ) : (
            <p style={{color:'#999'}}>No variables yet</p>
          )}
        </div>

        <h4 style={{marginTop:12}}>Output</h4>
        <pre style={outputStyle}>{output || '(no output yet)'}</pre>
      </div>
    </div>
  );
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 16,
  marginTop: 16
};

const controlsStyle = {
  display: 'flex',
  gap: 8,
  alignItems: 'center',
  marginBottom: 16,
  flexWrap: 'wrap'
};

const btnStyle = {
  padding: '6px 10px',
  borderRadius: 6,
  border: 'none',
  background: '#a855f7',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 12
};

const sliderStyle = {
  flex: 1,
  minWidth: 150,
  cursor: 'pointer'
};

const stepCountStyle = {
  fontSize: 12,
  color: '#666666',
  minWidth: 100
};

const selectStyle = {
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid rgba(168,85,247,0.2)',
  background: '#fff',
  color: '#1a1a1a'
};

const editorContainerStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  marginBottom: 16,
  border: '1px solid rgba(168,85,247,0.1)'
};

const stateContainerStyle = {
  background: '#fff',
  border: '1px solid rgba(168,85,247,0.1)',
  borderRadius: 8,
  padding: 12
};

const variablesStyle = {
  background: '#f8f7ff',
  padding: 10,
  borderRadius: 6,
  marginTop: 8,
  maxHeight: 150,
  overflowY: 'auto'
};

const variableItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '6px 0',
  borderBottom: '1px solid rgba(168,85,247,0.1)',
  fontSize: 12
};

const outputStyle = {
  background: '#f8f7ff',
  padding: 10,
  borderRadius: 6,
  marginTop: 8,
  fontSize: 12,
  maxHeight: 120,
  overflowY: 'auto'
};
