import React, { useState, useEffect } from 'react';
import { getOrCreateSocket } from '../utils/BattleSocket';

/**
 * BattleLobby - Find and join 1v1 battles
 */
export default function BattleLobby({ onBattleStart }) {
  const [status, setStatus] = useState('idle'); // 'idle', 'searching', 'matched', 'ready'
  const [opponent, setOpponent] = useState(null);
  const [battleId, setBattleId] = useState(null);
  const socket = getOrCreateSocket();

  useEffect(() => {
    const unsubBattleMatched = socket.on('battle_matched', (data) => {
      setOpponent(data.opponent);
      setBattleId(data.battleId);
      setStatus('matched');
    });

    const unsubBattleStart = socket.on('battle_start', (data) => {
      onBattleStart(data);
      setStatus('ready');
    });

    return () => {
      unsubBattleMatched();
      unsubBattleStart();
    };
  }, [socket, onBattleStart]);

  function handleSearchBattle() {
    setStatus('searching');
    socket.send('search_battle', {});
  }

  function handleAcceptBattle() {
    socket.send('accept_battle', { battleId });
  }

  function handleCancelSearch() {
    setStatus('idle');
    socket.send('cancel_search', {});
    setOpponent(null);
  }

  return (
    <div style={containerStyle}>
      <h2>1v1 Battle Mode</h2>
      <p style={{color:'#666666'}}>Challenge another player in real-time</p>

      {status === 'idle' && (
        <button onClick={handleSearchBattle} style={primaryBtnStyle}>
          🎮 Find a Match
        </button>
      )}

      {status === 'searching' && (
        <div style={searchingStyle}>
          <div style={spinnerStyle} />
          <p>Searching for opponent...</p>
          <button onClick={handleCancelSearch} style={secondaryBtnStyle}>
            Cancel
          </button>
        </div>
      )}

      {status === 'matched' && opponent && (
        <div style={matchedStyle}>
          <h3>🎉 Match Found!</h3>
          <div style={opponentCardStyle}>
            <div style={{textAlign:'center'}}>
              <div style={avatarStyle}>👤</div>
              <h4>{opponent.username}</h4>
              <p style={{fontSize:12,color:'#999'}}>Rating: {opponent.rating}</p>
            </div>
          </div>
          <button onClick={handleAcceptBattle} style={primaryBtnStyle}>
            Accept Challenge
          </button>
        </div>
      )}
    </div>
  );
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 24,
  textAlign: 'center'
};

const primaryBtnStyle = {
  background: '#a855f7',
  color: '#fff',
  padding: '10px 20px',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 14,
  fontWeight: 600,
  marginTop: 12
};

const secondaryBtnStyle = {
  background: 'transparent',
  color: '#a855f7',
  padding: '10px 20px',
  border: '1px solid rgba(168,85,247,0.3)',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 14
};

const searchingStyle = {
  padding: 24,
  textAlign: 'center',
  marginTop: 16
};

const spinnerStyle = {
  width: 40,
  height: 40,
  border: '3px solid #e9e5f5',
  borderTopColor: '#a855f7',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
  margin: '0 auto 12px'
};

const matchedStyle = {
  padding: 24,
  marginTop: 16
};

const opponentCardStyle = {
  background: '#fff',
  border: '1px solid rgba(168,85,247,0.1)',
  borderRadius: 8,
  padding: 16,
  marginBottom: 16
};

const avatarStyle = {
  width: 80,
  height: 80,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #a855f7, #ec4899)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 32,
  margin: '0 auto 12px'
};
