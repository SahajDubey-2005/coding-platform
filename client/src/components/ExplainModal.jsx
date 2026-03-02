import React, { useState } from 'react';
import { explainCode } from '../services/api';

/**
 * ExplainModal - Shows AI explanation of user's code
 */
export default function ExplainModal({ code, language, onClose, isOpen }) {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (isOpen && !explanation && !loading) {
      handleExplain();
    }
  }, [isOpen]);

  async function handleExplain() {
    setLoading(true);
    setError(null);
    try {
      const result = await explainCode(code, language);
      setExplanation(result.explanation || 'No explanation available');
    } catch (err) {
      setError(err.message || 'Failed to get explanation');
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={overlayStyle} />

      {/* Modal */}
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h3>Code Explanation</h3>
          <button onClick={onClose} style={closeStyle}>✕</button>
        </div>

        <div style={contentStyle}>
          {loading && (
            <div style={{textAlign:'center',padding:24}}>
              <div style={loadingSpinnerStyle} />
              <p style={{color:'#666666', marginTop:12}}>Analyzing your code...</p>
            </div>
          )}

          {error && (
            <div style={{background:'#fee2e2', border:'1px solid #fca5a5', borderRadius:6, padding:12, color:'#991b1b'}}>
              {error}
            </div>
          )}

          {explanation && !loading && (
            <div style={explanationStyle}>
              <p>{explanation}</p>
            </div>
          )}
        </div>

        <div style={footerStyle}>
          <button onClick={onClose} style={closeBtnStyle}>
            Close
          </button>
          {explanation && (
            <button onClick={handleExplain} style={primaryBtnStyle}>
              Regenerate
            </button>
          )}
        </div>
      </div>
    </>
  );
}

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  zIndex: 999
};

const modalStyle = {
  position: 'fixed',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  background: '#fff',
  borderRadius: 8,
  boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  width: '90%',
  maxWidth: 600,
  maxHeight: '80vh',
  overflowY: 'auto',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 16,
  borderBottom: '1px solid rgba(168,85,247,0.1)'
};

const closeStyle = {
  background: 'transparent',
  border: 'none',
  fontSize: 20,
  color: '#999',
  cursor: 'pointer'
};

const contentStyle = {
  padding: 20,
  flex: 1
};

const explanationStyle = {
  lineHeight: 1.6,
  color: '#333',
  fontSize: 14
};

const loadingSpinnerStyle = {
  width: 40,
  height: 40,
  border: '3px solid #e9e5f5',
  borderTopColor: '#a855f7',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
  margin: '0 auto'
};

const footerStyle = {
  display: 'flex',
  gap: 8,
  padding: 16,
  borderTop: '1px solid rgba(168,85,247,0.1)',
  justifyContent: 'flex-end'
};

const closeBtnStyle = {
  padding: '8px 16px',
  border: '1px solid rgba(168,85,247,0.2)',
  background: 'transparent',
  borderRadius: 6,
  color: '#666666',
  cursor: 'pointer',
  fontWeight: 600
};

const primaryBtnStyle = {
  padding: '8px 16px',
  background: '#a855f7',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};
