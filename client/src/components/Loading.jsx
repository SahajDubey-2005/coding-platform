import React from 'react';

export default function Loading({ small = false }){
  return (
    <div style={{display:'flex',alignItems:'center',gap:12,margin:'12px 0'}}>
      <div className={small ? 'spinner small' : 'spinner'} />
      <div style={{color:'#9fb3d9'}}>{small ? 'Loading...' : 'Loading content...'}</div>
    </div>
  );
}
