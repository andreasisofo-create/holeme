import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';

export function PermissionScreen() {
  const { startExperience } = useAppStore();
  const [loading, setLoading] = useState(false);

  const handleStart = () => {
    setLoading(true);
    // Small delay so the user sees the button feedback before the browser
    // permission dialog appears (which can block the main thread on some devices).
    setTimeout(() => {
      startExperience();
    }, 120);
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
