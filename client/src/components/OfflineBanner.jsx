import React, { useEffect, useState } from 'react';
import { isOnline } from '../utils/OfflineManager';

/**
 * OfflineBanner - Shows offline status and cached data info
 */
export default function OfflineBanner() {
  const [online, setOnline] = useState(isOnline());
  const [showBanner, setShowBanner] = useState(!isOnline());

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      setShowBanner(true);
      setTimeout(() => setShowBanner(false), 3000);
    };

    const handleOffline = () => {
      setOnline(false);
      setShowBanner(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showBanner) return null;

  return (
    <div style={bannerStyle(online)}>
      <div style={contentStyle}>
        <span style={{fontSize:14, fontWeight:600}}>
          {online ? '✓ Back Online' : '📡 You are Offline'}
        </span>
        <span style={{fontSize:12, opacity:0.9}}>
          {online 
            ? 'Your connection is restored. Changes will sync.' 
            : 'You can view cached problems. Changes will sync when online.'}
        </span>
      </div>
      <button
        onClick={() => setShowBanner(false)}
        style={{background:'transparent', border:'none', color:'#fff', cursor:'pointer', fontSize:18}}
      >
        ✕
      </button>
    </div>
  );
}

const bannerStyle = (online) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  background: online ? '#10b981' : '#f59e0b',
  color: '#fff',
  padding: '12px 20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  zIndex: 1000,
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
});

const contentStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4
};
