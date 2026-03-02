import React from 'react';

export default function Alert({ message, type = 'error' }){
  const bg = type === 'error' ? '#7f1d1d' : '#064e3b';
  return (
    <div style={{background:bg,color:'#fff',padding:10,borderRadius:6,marginTop:8}}>
      {message}
    </div>
  );
}
