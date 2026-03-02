import React from 'react';
import { Link } from 'react-router-dom';

export default function ProblemCard({ problem }){
  const { id, title, difficulty, tags } = problem;
  return (
    <Link to={`/problems/${id}`} style={cardStyle}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <strong>{title}</strong>
        <span style={badge(difficulty)}>{difficulty}</span>
      </div>
      <div style={{marginTop:8,color:'#cfe8ff'}}>
        {tags.map(t=> <span key={t} style={{marginRight:8,fontSize:12}}>#{t}</span>)}
      </div>
    </Link>
  );
}

const cardStyle = {display:'block',padding:16,background:'#f8f7ff',borderRadius:8,textDecoration:'none',color:'#1a1a1a',border:'1px solid rgba(168,85,247,0.2)'};
const badge = (d) => ({fontSize:12,padding:'4px 8px',borderRadius:6,background: d==='Easy'?'#10b981':d==='Medium'?'#f59e0b':'#ef4444',color:'#fff'});
