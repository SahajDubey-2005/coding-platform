import React from 'react';

/**
 * CompressionScore - Show code compression/quality score after submission
 * Visual bar, badge, and breakdown
 */
export default function CompressionScore({ score = 0, breakdown = {} }) {
  // score is 0-100
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  const scoreLabel = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Work';

  const {
    simplicity = 0,      // 0-30
    efficiency = 0,      // 0-30
    readability = 0,     // 0-40
    testCoverage = 0     // 0-20 (bonus)
  } = breakdown;

  return (
    <div style={containerStyle}>
      <h3>Compression & Quality Score</h3>

      {/* Main Score Display */}
      <div style={scoreDisplayStyle}>
        <div style={scoreCircleStyle(scoreColor)}>
          <span style={{fontSize:48,fontWeight:700,color:'#fff'}}>{score}</span>
          <span style={{fontSize:12,color:'rgba(255,255,255,0.9)'}}>/ 100</span>
        </div>
        <div>
          <h4 style={{color:scoreColor}}>{scoreLabel}</h4>
          <p style={{fontSize:12,color:'#999',marginTop:4}}>Your code quality and efficiency rating</p>
        </div>
      </div>

      {/* Score Breakdown */}
      <div style={breakdownContainerStyle}>
        <h4 style={{marginBottom:12}}>Breakdown</h4>
        
        <ScoreBar label="Simplicity" score={simplicity} maxScore={30} />
        <ScoreBar label="Efficiency" score={efficiency} maxScore={30} />
        <ScoreBar label="Readability" score={readability} maxScore={40} />
        <ScoreBar label="Test Coverage (Bonus)" score={testCoverage} maxScore={20} isBonu={true} />
      </div>

      {/* Tips */}
      <div style={tipsContainerStyle}>
        <h4>💡 How to Improve</h4>
        <ul style={{marginLeft:16,color:'#666666',fontSize:12,lineHeight:1.6}}>
          {simplicity < 25 && <li>Simplify your logic - break complex functions into smaller helpers</li>}
          {efficiency < 25 && <li>Optimize loops and reduce nested conditions</li>}
          {readability < 35 && <li>Use meaningful variable names and add comments</li>}
          {score < 60 && <li>Review best solutions to see different approaches</li>}
        </ul>
      </div>
    </div>
  );
}

function ScoreBar({ label, score, maxScore, isBonus = false }) {
  const percentage = (score / maxScore) * 100;
  const barColor = percentage >= 80 ? '#10b981' : percentage >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{marginBottom:12}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
        <span style={{fontSize:12,fontWeight:600}}>{label}</span>
        <span style={{fontSize:12,color:'#999'}}>{score}/{maxScore}{isBonus ? ' (bonus)' : ''}</span>
      </div>
      <div style={{background:'#e9e5f5',borderRadius:6,height:8,overflow:'hidden'}}>
        <div
          style={{
            background:barColor,
            height:'100%',
            width:`${percentage}%`,
            transition:'width 0.3s ease'
          }}
        />
      </div>
    </div>
  );
}

function ScoreCircle({ color }) {
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
    height: 140,
    borderRadius: '50%',
    background: color,
    boxShadow: `0 4px 12px ${color}40`
  };
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 20,
  marginTop: 16
};

const scoreDisplayStyle = {
  display: 'flex',
  gap: 20,
  alignItems: 'center',
  marginBottom: 24,
  padding: 16,
  background: '#fff',
  borderRadius: 8,
  border: '1px solid rgba(168,85,247,0.1)'
};

const scoreCircleStyle = (color) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  width: 140,
  height: 140,
  borderRadius: '50%',
  background: color,
  boxShadow: `0 4px 12px ${color}40`
});

const breakdownContainerStyle = {
  background: '#fff',
  padding: 16,
  borderRadius: 8,
  border: '1px solid rgba(168,85,247,0.1)',
  marginBottom: 16
};

const tipsContainerStyle = {
  background: '#fffbeb',
  border: '1px solid #fcd34d',
  borderRadius: 8,
  padding: 12
};
