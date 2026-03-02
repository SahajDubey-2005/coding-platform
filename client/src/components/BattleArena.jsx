import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { getOrCreateSocket } from '../utils/BattleSocket';

/**
 * BattleArena - Live 1v1 coding battle
 * Shows opponent code, real-time updates, and winner
 */
export default function BattleArena({ battleId, problem, opponent }) {
  const [myCode, setMyCode] = useState('');
  const [opponentCode, setOpponentCode] = useState('');
  const [mySubmitted, setMySubmitted] = useState(false);
  const [opponentSubmitted, setOpponentSubmitted] = useState(false);
  const [winner, setWinner] = useState(null);
  const [countdown, setCountdown] = useState(300); // 5 minutes
  const socket = getOrCreateSocket();

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timer);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // WebSocket listeners
  useEffect(() => {
    const unsubOpponentCode = socket.on('opponent_code_update', (data) => {
      setOpponentCode(data.code);
    });

    const unsubOpponentSubmit = socket.on('opponent_submitted', (data) => {
      setOpponentSubmitted(true);
    });

    const unsubBattleEnd = socket.on('battle_end', (data) => {
      setWinner(data.winner);
    });

    return () => {
      unsubOpponentCode();
      unsubOpponentSubmit();
      unsubBattleEnd();
    };
  }, [socket]);

  function handleCodeChange(value) {
    setMyCode(value || '');
    socket.send('code_update', { battleId, code: value });
  }

  function handleSubmit() {
    setMySubmitted(true);
    socket.send('submit_code', { battleId, code: myCode, language: 'cpp' });
  }

  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;
  const timeExpired = countdown === 0;

  if (winner) {
    return (
      <div style={containerStyle}>
        <div style={winnerStyle}>
          <h2>{winner === 'you' ? '🎉 You Won!' : '😢 You Lost'}</h2>
          <p style={{color:'#666666',marginTop:12}}>
            Opponent: {opponent?.username}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* Header with timer */}
      <div style={headerStyle}>
        <h3>Battle vs {opponent?.username}</h3>
        <div style={timerStyle(timeExpired)}>
          <span style={{fontSize:24,fontWeight:700}}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Editors side by side */}
      <div style={arenaSplitStyle}>
        {/* My editor */}
        <div style={editorColumnStyle}>
          <h4>Your Code</h4>
          <Editor
            height="400px"
            language="cpp"
            value={myCode}
            onChange={handleCodeChange}
            options={{minimap:{enabled:false}}}
          />
          <button
            onClick={handleSubmit}
            disabled={mySubmitted || timeExpired}
            style={{...submitBtnStyle, opacity: mySubmitted ? 0.5 : 1}}
          >
            {mySubmitted ? '✓ Submitted' : 'Submit Solution'}
          </button>
        </div>

        {/* Opponent's code (read-only) */}
        <div style={editorColumnStyle}>
          <h4>Opponent Code {opponentSubmitted && '✓'}</h4>
          <Editor
            height="400px"
            language="cpp"
            value={opponentCode}
            options={{readOnly:true, minimap:{enabled:false}}}
          />
        </div>
      </div>
    </div>
  );
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 16
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 16,
  paddingBottom: 12,
  borderBottom: '1px solid rgba(168,85,247,0.1)'
};

const timerStyle = (expired) => ({
  background: expired ? '#ef4444' : '#a855f7',
  color: '#fff',
  padding: '10px 16px',
  borderRadius: 8,
  fontWeight: 600
});

const arenaSplitStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 16
};

const editorColumnStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  border: '1px solid rgba(168,85,247,0.1)'
};

const submitBtnStyle = {
  width: '100%',
  padding: '10px',
  marginTop: 8,
  background: '#a855f7',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};
