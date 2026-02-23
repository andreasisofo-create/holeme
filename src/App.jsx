import React from 'react';
import { useAppStore } from './stores/appStore';
import { Experience } from './components/Experience';
import { PermissionScreen } from './components/ui/PermissionScreen';
import { StatusBar } from './components/ui/StatusBar';
import { VoiceIndicator } from './components/ui/VoiceIndicator';

/**
 * Scanning overlay with animated viewfinder corners and scan line.
 * Shown when the app is in "scanning" state to guide the user
 * towards pointing the camera at their business card.
 */
function ScanningOverlay() {
  return (
    <div className="scanning-overlay">
      <div className="scanning-vignette" />
      <div className="scanning-guide">
        {/* Four corner brackets */}
        <div className="scanning-corner tl" />
        <div className="scanning-corner tr" />
        <div className="scanning-corner bl" />
        <div className="scanning-corner br" />
        {/* Animated scan line */}
        <div className="scanning-line" />
        {/* Hint below the viewfinder */}
        <p className="scanning-hint">Posiziona il biglietto qui</p>
      </div>
    </div>
  );
}

function App() {
  const { appState, error, isTracking } = useAppStore();

  // Error screen
  if (error) {
    return (
      <div className="error-screen">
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
    return <PermissionScreen />;
  }

  // Main AR experience
  return (
    <div className="app">
      <Experience />

      {/* Scanning viewfinder overlay - only while scanning (not yet tracking) */}
      {appState === 'scanning' && !isTracking && <ScanningOverlay />}

      {/* Subtle glow behind the avatar area when tracking */}
      {isTracking && <div className="avatar-glow" />}

      <StatusBar />
      <VoiceIndicator />
    </div>
  );
}

export default App;
