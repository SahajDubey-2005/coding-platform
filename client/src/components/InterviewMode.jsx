import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';

/**
 * InterviewMode - Fullscreen immersive coding interview
 * Timer, random problems, disable navigation, performance summary
 */
export default function InterviewMode({ onExit }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
  const [code, setCode] = useState('');
  const [problemIndex, setProblemIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());

  const problems = [
    { id: 1, title: 'Two Sum', difficulty: 'Easy' },
    { id: 2, title: 'Median of Two Sorted Arrays', difficulty: 'Hard' },
    { id: 3, title: 'Longest Substring', difficulty: 'Medium' }
  ];

  const currentProblem = problems[problemIndex];

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setIsFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fullscreen on mount
  useEffect(() => {
    const enterFullscreen = async () => {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.log('Fullscreen request failed', err);
      }
    };
    enterFullscreen();

    // Prevent exit
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (isFullscreen) {
        document.exitFullscreen().catch(err => console.log(err));
      }
    };
  }, []);

  function handleNextProblem() {
    if (problemIndex < problems.length - 1) {
      setProblemIndex(problemIndex + 1);
      setCode('');
    } else {
      setIsFinished(true);
    }
  }

  function handleFinish() {
    setIsFinished(true);
  }

  const elapsedTime = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (isFinished) {
    return (
      <div style={summaryContainerStyle}>
        <div style={summaryCardStyle}>
          <h1>Interview Completed!</h1>
          <div style={{marginTop:24}}>
            <SummaryStat label="Total Time" value={formatTime(elapsedTime)} />
            <SummaryStat label="Problems Attempted" value={problemIndex + 1} />
            <SummaryStat label="Time per Problem" value={formatTime(Math.floor(elapsedTime / (problemIndex + 1)))} />
          </div>
          <button onClick={onExit} style={exitBtnStyle}>
            Exit Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <h3 style={{color:'#fff'}}>{currentProblem.title}</h3>
          <span style={{...difficultyBadge(currentProblem.difficulty)}}>{currentProblem.difficulty}</span>
        </div>
        <div style={{display:'flex',gap:16,alignItems:'center'}}>
          <div style={{color:'#fff'}}>
            <span style={{fontSize:20,fontWeight:700}}>
              {String(minutes).padStart(2,'0')}:{String(seconds).padStart(2,'0')}
            </span>
          </div>
          <div style={{fontSize:12,color:'#ccc'}}>
            Problem {problemIndex + 1}/{problems.length}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={contentStyle}>
        <div style={problemPanelStyle}>
          <h4>Problem Description</h4>
          <p style={{marginTop:8,lineHeight:1.6}}>
            Write a function to solve this coding problem efficiently.
          </p>
          <p style={{marginTop:12,background:'#f0f0f0',padding:12,borderRadius:6,fontFamily:'monospace'}}>
            Example input/output will appear here
          </p>
        </div>

        <div style={editorPanelStyle}>
          <Editor
            height="100%"
            language="cpp"
            value={code}
            onChange={(val) => setCode(val || '')}
            options={{minimap:{enabled:false}}}
          />
        </div>
      </div>

      {/* Footer */}
      <div style={footerStyle}>
        <button onClick={handleNextProblem} style={nextBtnStyle} disabled={problemIndex >= problems.length - 1}>
          Next Problem →
        </button>
        <button onClick={handleFinish} style={finishBtnStyle}>
          Finish Interview
        </button>
      </div>
    </div>
  );
}

function SummaryStat({ label, value }) {
  return (
    <div style={{display:'flex',justifyContent:'space-between',padding:12,background:'#f8f7ff',borderRadius:6,marginBottom:8}}>
      <span style={{color:'#666666'}}>{label}</span>
      <span style={{fontWeight:600,color:'#a855f7'}}>{value}</span>
    </div>
  );
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function difficultyBadge(level) {
  const colors = {
    'Easy': '#10b981',
    'Medium': '#f59e0b',
    'Hard': '#ef4444'
  };
  return {
    background: colors[level],
    color: '#fff',
    padding: '4px 8px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600
  };
}

const containerStyle = {
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  background: '#1a1a1a',
  color: '#fff'
};

const headerStyle = {
  background: '#000',
  padding: '16px 20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid rgba(168,85,247,0.2)'
};

const contentStyle = {
  display: 'grid',
  gridTemplateColumns: '350px 1fr',
  gap: 0,
  flex: 1,
  overflow: 'hidden'
};

const problemPanelStyle = {
  padding: 16,
  background: '#2a2a2a',
  overflowY: 'auto',
  borderRight: '1px solid rgba(168,85,247,0.2)',
  color: '#fff'
};

const editorPanelStyle = {
  overflow: 'hidden',
  borderRadius: 0
};

const footerStyle = {
  padding: '16px 20px',
  background: '#000',
  borderTop: '1px solid rgba(168,85,247,0.2)',
  display: 'flex',
  gap: 12,
  justifyContent: 'flex-end'
};

const nextBtnStyle = {
  padding: '10px 16px',
  background: '#a855f7',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};

const finishBtnStyle = {
  padding: '10px 16px',
  background: '#ef4444',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};

const summaryContainerStyle = {
  height: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #a855f7, #ec4899)'
};

const summaryCardStyle = {
  background: '#fff',
  borderRadius: 12,
  padding: 32,
  textAlign: 'center',
  boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
};

const exitBtnStyle = {
  marginTop: 24,
  padding: '12px 24px',
  background: '#a855f7',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};
