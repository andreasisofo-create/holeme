import React, { useState, useEffect, useRef } from 'react';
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

/**
 * Diagnostic panel — shows full pipeline state + captured errors.
 * Toggle with the DIAG button (top-right). Auto-opens on errors.
 */
function DiagnosticPanel() {
  const { appState, isTracking, avatarVisible, avatarLoaded, isSpeaking, conversationActive } = useAppStore();
  const [open, setOpen] = useState(false);
  const [checks, setChecks] = useState({
    glb: { status: 'pending', detail: '' },
    shader: { status: 'pending', detail: '' },
    webgl: { status: 'pending', detail: '' },
    zpt: { status: 'pending', detail: '' },
  });
  const [errors, setErrors] = useState([]);
  const ranRef = useRef(false);

  // Capture WebGL context loss
  useEffect(() => {
    const canvas = document.getElementById('zapparCanvas');
    if (!canvas) return;
    const onLost = (e) => {
      setErrors(prev => [...prev, `WebGL CONTEXT LOST: ${e.statusMessage || 'unknown'}`]);
      setChecks(prev => ({ ...prev, webgl: { status: 'fail', detail: 'Context lost' } }));
      setOpen(true);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [appState]);

  // Run diagnostics once when tracking starts
  useEffect(() => {
    if (!isTracking || ranRef.current) return;
    ranRef.current = true;

    const newChecks = { ...checks };
    const newErrors = [];

    // Check WebGL
    try {
      const canvas = document.getElementById('zapparCanvas');
      if (canvas) {
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (gl) {
          const loseExt = gl.getExtension('WEBGL_lose_context');
          newChecks.webgl = {
            status: gl.isContextLost() ? 'fail' : 'ok',
            detail: gl.isContextLost()
              ? 'Context lost'
              : `${gl.getParameter(gl.RENDERER)} | MAX_TEX=${gl.getParameter(gl.MAX_TEXTURE_SIZE)}`
          };
        } else {
          newChecks.webgl = { status: 'fail', detail: 'Cannot get GL context from canvas' };
          newErrors.push('WebGL context inaccessible');
        }
      } else {
        newChecks.webgl = { status: 'fail', detail: 'zapparCanvas not found in DOM' };
        newErrors.push('Canvas element missing');
      }
    } catch (e) {
      newChecks.webgl = { status: 'fail', detail: e.message };
      newErrors.push(`WebGL check error: ${e.message}`);
    }

    // Check GLB asset
    fetch('./assets/avatars/demo-avatar.glb', { method: 'HEAD' })
      .then(r => {
        if (r.ok) {
          newChecks.glb = { status: 'ok', detail: `HTTP ${r.status}, type=${r.headers.get('content-type')}` };
        } else {
          newChecks.glb = { status: 'fail', detail: `HTTP ${r.status}` };
          newErrors.push(`GLB 404: HTTP ${r.status}`);
        }
        return fetch('./assets/business-card.zpt', { method: 'HEAD' });
      })
      .then(r => {
        newChecks.zpt = r.ok
          ? { status: 'ok', detail: `HTTP ${r.status}` }
          : { status: 'fail', detail: `HTTP ${r.status}` };
        if (!r.ok) newErrors.push(`ZPT 404: HTTP ${r.status}`);
      })
      .catch(e => {
        newErrors.push(`Fetch error: ${e.message}`);
      })
      .finally(() => {
        // Check shader compile (probe the GL program info log)
        try {
          const canvas = document.getElementById('zapparCanvas');
          const gl = canvas && (canvas.getContext('webgl2') || canvas.getContext('webgl'));
          if (gl) {
            const glError = gl.getError();
            newChecks.shader = glError === gl.NO_ERROR
              ? { status: 'ok', detail: 'No GL errors' }
              : { status: 'warn', detail: `GL error code: ${glError}` };
          }
        } catch (e) {
          newChecks.shader = { status: 'warn', detail: e.message };
        }

        setChecks({ ...newChecks });
        if (newErrors.length > 0) {
          setErrors(prev => [...prev, ...newErrors]);
          setOpen(true);
        }
      });
  }, [isTracking]);

  const statusIcon = (s) => s === 'ok' ? '[OK]' : s === 'fail' ? '[FAIL]' : s === 'warn' ? '[WARN]' : '[...]';
  const statusColor = (s) => s === 'ok' ? '#4ade80' : s === 'fail' ? '#f87171' : s === 'warn' ? '#fbbf24' : '#94a3b8';

  const hasIssue = Object.values(checks).some(c => c.status === 'fail') || errors.length > 0;

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', top: 12, right: 12, zIndex: 10000,
          padding: '8px 14px', borderRadius: 8,
          background: hasIssue ? '#ef4444' : 'rgba(0,0,0,0.7)',
          color: '#fff', border: '1px solid rgba(255,255,255,0.2)',
          fontSize: 13, fontWeight: 700, fontFamily: 'monospace',
          cursor: 'pointer', backdropFilter: 'blur(4px)',
        }}
      >
        {hasIssue ? 'DIAG (!)' : 'DIAG'}
      </button>

      {open && (
        <div style={{
          position: 'fixed', top: 50, right: 8, left: 8, zIndex: 10000,
          maxHeight: '75vh', overflow: 'auto',
          background: 'rgba(0,0,0,0.95)', color: '#fff',
          borderRadius: 12, padding: 16, fontSize: 12,
          fontFamily: 'monospace', lineHeight: 1.6,
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, borderBottom: '1px solid #333', paddingBottom: 6 }}>
            Diagnostica Pipeline
          </div>

          {/* App State */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: '#60a5fa', fontWeight: 600 }}>Stato App</div>
            <div>appState: <b>{appState}</b></div>
            <div>isTracking: <b style={{ color: isTracking ? '#4ade80' : '#f87171' }}>{String(isTracking)}</b></div>
            <div>avatarVisible: <b style={{ color: avatarVisible ? '#4ade80' : '#f87171' }}>{String(avatarVisible)}</b></div>
            <div>avatarLoaded: <b style={{ color: avatarLoaded ? '#4ade80' : '#fbbf24' }}>{String(avatarLoaded)}</b></div>
            <div>isSpeaking: <b>{String(isSpeaking)}</b></div>
            <div>conversationActive: <b>{String(conversationActive)}</b></div>
          </div>

          {/* Pipeline Checks */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: '#60a5fa', fontWeight: 600 }}>Pipeline Checks</div>
            {Object.entries(checks).map(([key, val]) => (
              <div key={key}>
                <span style={{ color: statusColor(val.status) }}>{statusIcon(val.status)}</span>{' '}
                <b>{key.toUpperCase()}</b>: {val.detail || '...'}
              </div>
            ))}
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ color: '#f87171', fontWeight: 600 }}>Errori Catturati</div>
              {errors.map((e, i) => (
                <div key={i} style={{ color: '#fca5a5', wordBreak: 'break-all' }}>{e}</div>
              ))}
            </div>
          )}

          {/* Hint */}
          <div style={{ color: '#666', fontSize: 10, marginTop: 8 }}>
            Fai screenshot di questo pannello e invialo per debug
          </div>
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
      <DiagnosticPanel />
      <DebugConsole />
    </div>
  );
}

export default App;
