import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';

/**
 * Pre-warm AudioContext on user gesture (required by iOS Safari).
 * Creates a silent AudioContext and resumes it — this "unlocks" audio
 * for all subsequent AudioContext creations (Vapi SDK, lip sync analyser).
 */
// Global AudioContext — kept alive to preserve iOS audio unlock
let _globalAudioCtx = null;

function unlockAudio() {
  try {
    if (_globalAudioCtx) return; // already unlocked
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    // Create a silent oscillator to fully activate the audio pipeline
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0; // silent
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(0);
    osc.stop(ctx.currentTime + 0.01);
    // Keep alive — do NOT close! iOS revokes unlock on close()
    _globalAudioCtx = ctx;
    console.log('[Audio] AudioContext unlocked via user gesture');
  } catch (e) {
    console.warn('[Audio] Failed to unlock AudioContext:', e);
  }
}

export function PermissionScreen() {
  const { startExperience, setError } = useAppStore();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);

    // 1. Unlock audio on this user gesture (iOS requirement)
    unlockAudio();

    // 2. Request camera + microphone permissions upfront
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      // Stop tracks — Zappar and Vapi will request their own streams
      stream.getTracks().forEach(track => track.stop());
      console.log('[Permissions] Camera + Microphone granted');
    } catch (err) {
      console.error('[Permissions] Permission denied:', err);
      // Try camera only — mic might work later via Vapi
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        camStream.getTracks().forEach(track => track.stop());
        console.warn('[Permissions] Only camera granted, mic denied — voice may not work');
      } catch (camErr) {
        console.error('[Permissions] Camera also denied:', camErr);
        setError('Servono i permessi di fotocamera e microfono per funzionare');
        setLoading(false);
        return;
      }
    }

    // 3. Start the AR experience
    startExperience();
  };

  return (
    <div className="permission-screen">
      {/* Floating ambient particles */}
      <div className="permission-particles">
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
        <div className="permission-particle" />
      </div>

      <div className="permission-content">
        {/* Logo */}
        <div className="logo">
          <div className="logo-icon">
            <span role="img" aria-label="avatar">👤</span>
          </div>
          <h1>HoloMe</h1>
        </div>

        {/* Description */}
        <p className="description">
          Inquadra il biglietto da visita per vedere l'avatar
          olografico prendere vita e conversare con te.
        </p>

        {/* Demo preview animation */}
        <div className="demo-preview">
          <div className="demo-card">
            <div className="demo-card-lines">
              <div className="demo-card-line" />
              <div className="demo-card-line" />
              <div className="demo-card-line" />
            </div>
            <div className="demo-beam" />
            <div className="demo-avatar-float" />
          </div>
        </div>

        {/* Requirements */}
        <div className="requirements">
          <p>Per funzionare, HoloMe ha bisogno di:</p>
          <ul>
            <li>
              <span role="img" aria-label="camera">📷</span>
              Accesso alla fotocamera
            </li>
            <li>
              <span role="img" aria-label="microphone">🎤</span>
              Accesso al microfono
            </li>
          </ul>
        </div>

        {/* Start Button */}
        <button
          className={`start-button${loading ? ' loading' : ''}`}
          onClick={handleStart}
          disabled={loading}
        >
          {loading ? (
            <span className="loading-spinner">
              <span className="spinner" />
            </span>
          ) : (
            'Continua'
          )}
        </button>

        <p className="hint">Funziona meglio con una buona illuminazione</p>
      </div>
    </div>
  );
}

export default PermissionScreen;
