import React, { useState, useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { Experience } from './components/Experience';
import { PermissionScreen } from './components/ui/PermissionScreen';
import { StatusBar } from './components/ui/StatusBar';
import { VoiceIndicator } from './components/ui/VoiceIndicator';

function ScanningOverlay() {
  return (
    <div className="scanning-overlay">
      <div className="scanning-vignette" />
      <div className="scanning-guide">
        <div className="scanning-corner tl" />
        <div className="scanning-corner tr" />
        <div className="scanning-corner bl" />
        <div className="scanning-corner br" />
        <div className="scanning-line" />
        <p className="scanning-hint">Posiziona il biglietto qui</p>
      </div>
    </div>
  );
}

/**
 * Debug console overlay - captures all console errors and unhandled exceptions.
 * Toggle with the bug button in the bottom-left corner.
 */
function DebugConsole() {
  const [logs, setLogs] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const addLog = (type, ...args) => {
      const msg = args.map(a => {
        if (a instanceof Error) return `${a.message}\n${a.stack}`;
        if (typeof a === 'object') {
          try { return JSON.stringify(a, null, 1); } catch { return String(a); }
        }
        return String(a);
      }).join(' ');
      setLogs(prev => [...prev.slice(-80), { type, msg, ts: Date.now() }]);
    };

    const origError = console.error;
    const origWarn = console.warn;
    const origLog = console.log;

    console.error = (...args) => { addLog('error', ...args); origError.apply(console, args); };
    console.warn = (...args) => { addLog('warn', ...args); origWarn.apply(console, args); };
    console.log = (...args) => { addLog('log', ...args); origLog.apply(console, args); };

    const onError = (e) => addLog('error', 'UNCAUGHT:', e.message || e.error || e);
    const onRejection = (e) => addLog('error', 'UNHANDLED REJECTION:', e.reason);

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);

    return () => {
      console.error = origError;
      console.warn = origWarn;
      console.log = origLog;
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  const errorCount = logs.filter(l => l.type === 'error').length;

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 12, left: 12, zIndex: 9999,
          width: 44, height: 44, borderRadius: '50%',
          background: errorCount > 0 ? '#ef4444' : 'rgba(0,0,0,0.6)',
          color: '#fff', border: 'none', fontSize: 18,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', backdropFilter: 'blur(4px)',
        }}
      >
        {errorCount > 0 ? errorCount : '🐛'}
      </button>

      {open && (
        <div style={{
          position: 'fixed', bottom: 60, left: 8, right: 8, zIndex: 9999,
          maxHeight: '60vh', overflow: 'auto',
          background: 'rgba(0,0,0,0.92)', color: '#fff',
          borderRadius: 12, padding: 12, fontSize: 11,
          fontFamily: 'monospace', lineHeight: 1.4,
          border: '1px solid rgba(255,255,255,0.15)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <b style={{ fontSize: 13 }}>Debug Console ({logs.length})</b>
            <button
              onClick={() => setLogs([])}
              style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: 11 }}
            >
              Clear
            </button>
          </div>
          {logs.length === 0 && <div style={{ color: '#666' }}>Nessun log</div>}
          {logs.map((l, i) => (
            <div key={i} style={{
              padding: '3px 0',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              color: l.type === 'error' ? '#f87171' : l.type === 'warn' ? '#fbbf24' : '#94a3b8',
              wordBreak: 'break-all',
            }}>
              <span style={{ opacity: 0.5, fontSize: 9 }}>
                {new Date(l.ts).toLocaleTimeString()}{' '}
              </span>
              {l.msg}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function App() {
  const { appState, error, isTracking } = useAppStore();

  // Error screen
  if (error) {
    return (
      <div className="error-screen">
        <DebugConsole />
        <div className="error-content">
          <span className="error-icon">⚠️</span>
          <h2>Errore</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Riprova
          </button>
        </div>
      </div>
    );
  }

  // Permission screen
  if (appState === 'permission') {
    return (
      <>
        <PermissionScreen />
        <DebugConsole />
      </>
    );
  }

  // Main AR experience
  return (
    <div className="app">
      <Experience />
      {appState === 'scanning' && !isTracking && <ScanningOverlay />}
      {isTracking && <div className="avatar-glow" />}
      <StatusBar />
      <VoiceIndicator />
      <DebugConsole />
    </div>
  );
}

export default App;
