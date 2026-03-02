import React, { useState } from 'react';
import Editor from '@monaco-editor/react';

/**
 * CodeComparison - Compare my code vs best code
 * Shows metrics: execution time, memory, code length
 */
export default function CodeComparison({
  myCode = '',
  bestCode = '',
  language = 'cpp',
  metrics = {}
}) {
  const [selectedView, setSelectedView] = useState('side-by-side'); // 'side-by-side' or 'stacked'

  const {
    myTime = 0,
    myMemory = 0,
    myLength = 0,
    bestTime = 0,
    bestMemory = 0,
    bestLength = 0
  } = metrics;

  const timeDiff = ((myTime - bestTime) / bestTime * 100).toFixed(1);
  const memoryDiff = ((myMemory - bestMemory) / bestMemory * 100).toFixed(1);

  return (
    <div style={containerStyle}>
      <h3>Compare Your Code vs Best Code</h3>

      {/* Metrics Summary */}
      <div style={metricsGridStyle}>
        <MetricCard
          label="Execution Time"
          myValue={`${myTime}ms`}
          bestValue={`${bestTime}ms`}
          diff={`${timeDiff}%`}
          color={timeDiff > 0 ? '#ef4444' : '#10b981'}
        />
        <MetricCard
          label="Memory Used"
          myValue={`${myMemory}MB`}
          bestValue={`${bestMemory}MB`}
          diff={`${memoryDiff}%`}
          color={memoryDiff > 0 ? '#ef4444' : '#10b981'}
        />
        <MetricCard
          label="Code Length"
          myValue={`${myLength} chars`}
          bestValue={`${bestLength} chars`}
          diff={`${((myLength - bestLength) / bestLength * 100).toFixed(1)}%`}
          color={myLength > bestLength ? '#ef4444' : '#10b981'}
        />
      </div>

      {/* View Toggle */}
      <div style={viewToggleStyle}>
        <button
          onClick={() => setSelectedView('side-by-side')}
          style={{...toggleBtnStyle, background: selectedView === 'side-by-side' ? '#a855f7' : '#e9e5f5'}}
        >
          Side by Side
        </button>
        <button
          onClick={() => setSelectedView('stacked')}
          style={{...toggleBtnStyle, background: selectedView === 'stacked' ? '#a855f7' : '#e9e5f5'}}
        >
          Stacked
        </button>
      </div>

      {/* Code Comparison */}
      {selectedView === 'side-by-side' ? (
        <div style={sideBySideStyle}>
          <div style={codeColumnStyle}>
            <h4 style={{color:'#ef4444'}}>Your Code</h4>
            <Editor
              height="400px"
              language={language}
              value={myCode}
              options={{readOnly:true, minimap:{enabled:false}}}
            />
          </div>
          <div style={codeColumnStyle}>
            <h4 style={{color:'#10b981'}}>Best Code</h4>
            <Editor
              height="400px"
              language={language}
              value={bestCode}
              options={{readOnly:true, minimap:{enabled:false}}}
            />
          </div>
        </div>
      ) : (
        <div style={stackedStyle}>
          <div style={stackedCodeStyle}>
            <h4 style={{color:'#ef4444',marginBottom:8}}>Your Code</h4>
            <Editor height="300px" language={language} value={myCode} options={{readOnly:true, minimap:{enabled:false}}} />
          </div>
          <div style={stackedCodeStyle}>
            <h4 style={{color:'#10b981',marginBottom:8}}>Best Code</h4>
            <Editor height="300px" language={language} value={bestCode} options={{readOnly:true, minimap:{enabled:false}}} />
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, myValue, bestValue, diff, color }) {
  return (
    <div style={metricCardStyle}>
      <h4 style={{fontSize:12,color:'#666666'}}>{label}</h4>
      <div style={{display:'flex',gap:12,marginTop:8,alignItems:'center'}}>
        <div>
          <p style={{fontSize:11,color:'#999'}}>Your: <span style={{color:'#1a1a1a',fontWeight:600}}>{myValue}</span></p>
          <p style={{fontSize:11,color:'#999'}}>Best: <span style={{color:'#10b981',fontWeight:600}}>{bestValue}</span></p>
        </div>
        <span style={{background:color,color:'#fff',padding:'4px 8px',borderRadius:6,fontSize:11,fontWeight:600}}>
          {diff}
        </span>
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

const metricsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
  marginBottom: 16
};

const metricCardStyle = {
  background: '#fff',
  padding: 12,
  borderRadius: 6,
  border: '1px solid rgba(168,85,247,0.1)'
};

const viewToggleStyle = {
  display: 'flex',
  gap: 8,
  marginBottom: 16
};

const toggleBtnStyle = {
  padding: '6px 12px',
  borderRadius: 6,
  border: 'none',
  color: '#1a1a1a',
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 600
};

const sideBySideStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 16
};

const codeColumnStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  border: '1px solid rgba(168,85,247,0.1)'
};

const stackedStyle = {
  display: 'grid',
  gap: 16
};

const stackedCodeStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  border: '1px solid rgba(168,85,247,0.1)'
};
