import React, { useState, useRef } from 'react';

/**
 * VoiceReader - Text-to-Speech for problem descriptions
 * Read problem aloud, support play/pause/speed control
 */
export default function VoiceReader({ problemText, problemTitle }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [voice, setVoice] = useState(0);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  // Get available voices
  React.useEffect(() => {
    const updateVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };
    
    window.speechSynthesis.onvoiceschanged = updateVoices;
    updateVoices();
  }, []);

  function handleSpeak() {
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    const text = `${problemTitle}. ${problemText}`;
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = speed;
    utterance.pitch = pitch;
    utterance.voice = voices[voice];

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  }

  function handlePause() {
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  }

  function handleStop() {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h4>🔊 Problem Audio</h4>
        <p style={{fontSize:12,color:'#999'}}>Listen to the problem description</p>
      </div>

      {/* Controls */}
      <div style={controlsStyle}>
        <button
          onClick={handleSpeak}
          disabled={isPlaying && !isPaused}
          style={btnStyle}
          title="Play"
        >
          {isPlaying && !isPaused ? '▶ Playing...' : '▶ Play'}
        </button>

        {isPlaying && (
          <button onClick={handlePause} style={btnStyle} title="Pause">
            ⏸ Pause
          </button>
        )}

        {(isPlaying || isPaused) && (
          <button onClick={handleStop} style={btnStyle} title="Stop">
            ⏹ Stop
          </button>
        )}
      </div>

      {/* Settings */}
      <div style={settingsStyle}>
        <div style={settingItemStyle}>
          <label style={{fontSize:12,color:'#666666'}}>Speed: {speed}x</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.25"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            style={{width:'100%'}}
          />
        </div>

        <div style={settingItemStyle}>
          <label style={{fontSize:12,color:'#666666'}}>Pitch: {pitch}</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            style={{width:'100%'}}
          />
        </div>

        {voices.length > 0 && (
          <div style={settingItemStyle}>
            <label style={{fontSize:12,color:'#666666'}}>Voice</label>
            <select
              value={voice}
              onChange={(e) => setVoice(Number(e.target.value))}
              style={selectStyle}
            >
              {voices.map((v, i) => (
                <option key={i} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Info */}
      <p style={{fontSize:11,color:'#999',marginTop:12}}>
        💡 Supports most modern browsers. Works best with Chrome, Edge, Safari.
      </p>
    </div>
  );
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 12,
  marginBottom: 16
};

const headerStyle = {
  marginBottom: 12
};

const controlsStyle = {
  display: 'flex',
  gap: 8,
  marginBottom: 12
};

const btnStyle = {
  padding: '8px 12px',
  borderRadius: 6,
  border: 'none',
  background: '#a855f7',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 600,
  ':disabled': {
    opacity: 0.6,
    cursor: 'not-allowed'
  }
};

const settingsStyle = {
  display: 'grid',
  gap: 10,
  padding: 10,
  background: '#fff',
  borderRadius: 6,
  border: '1px solid rgba(168,85,247,0.1)'
};

const settingItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4
};

const selectStyle = {
  padding: '6px',
  borderRadius: 4,
  border: '1px solid rgba(168,85,247,0.2)',
  background: '#fff',
  color: '#1a1a1a',
  fontSize: 12
};
