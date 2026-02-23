import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../stores/appStore';

export function StatusBar() {
  const { appState, isTracking, isListening, isSpeaking } = useAppStore();
  const [visible, setVisible] = useState(false);
  const [displayStatus, setDisplayStatus] = useState(null);
  const timeoutRef = useRef(null);

  const getStatus = () => {
    if (isSpeaking) return { icon: '🗣️', text: 'Sta parlando', cls: 'speaking', dots: true };
    if (isListening) return { icon: '🎤', text: 'Ti ascolto', cls: 'listening', dots: true };
    if (isTracking) return { icon: '✅', text: 'Biglietto rilevato', cls: 'tracking', dots: false };
    if (appState === 'scanning') return { icon: '📷', text: 'Inquadra il biglietto', cls: '', dots: true };
    return null;
  };

  const status = getStatus();

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (status) {
      // If we already have a different status showing, fade out briefly then update
      if (displayStatus && displayStatus.cls !== status.cls) {
        setVisible(false);
        timeoutRef.current = setTimeout(() => {
          setDisplayStatus(status);
          setVisible(true);
        }, 200);
      } else {
        setDisplayStatus(status);
        setVisible(true);
      }
    } else {
      setVisible(false);
      timeoutRef.current = setTimeout(() => {
        setDisplayStatus(null);
      }, 400);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [status?.cls, status?.text]);

  if (!displayStatus) return null;

  return (
    <div
      className={`status-bar ${displayStatus.cls}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-8px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease, background 0.4s ease',
      }}
    >
      <span className="status-icon">{displayStatus.icon}</span>
      <span className="status-text">
        {displayStatus.text}
        {displayStatus.dots && (
          <span className="status-dots">
            <span className="status-dot" />
            <span className="status-dot" />
            <span className="status-dot" />
          </span>
        )}
      </span>
    </div>
  );
}

export default StatusBar;
