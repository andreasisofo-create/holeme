import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../stores/appStore';

/**
 * Generates waveform bar heights from the current volume level.
 * Returns an array of 5 heights (in px) that look like an audio waveform.
 */
function useWaveformHeights(volumeLevel, barCount = 5) {
  return useMemo(() => {
    // Generate a pleasing waveform shape: outer bars shorter, center taller
    const shapeWeights = [0.5, 0.8, 1.0, 0.8, 0.5];
    const minH = 6;
    const maxH = 28;
    return Array.from({ length: barCount }, (_, i) => {
      const weight = shapeWeights[i] || 0.7;
      // Add some pseudo-randomness per bar using the volume as seed
      const jitter = Math.sin((volumeLevel + 0.1) * (i + 1) * 7.3) * 0.2;
      const h = minH + (maxH - minH) * volumeLevel * (weight + jitter);
      return Math.max(minH, Math.min(maxH, h));
    });
  }, [volumeLevel, barCount]);
}

export function VoiceIndicator() {
  const { isTracking, isListening, isSpeaking, conversationActive, volumeLevel } = useAppStore();
  const [isMuted, setIsMuted] = useState(false);
  const waveHeights = useWaveformHeights(volumeLevel);

  // Only show when tracking
  if (!isTracking) return null;

  // Determine visual state
  const getIndicatorState = () => {
    if (isSpeaking) {
      return {
        className: 'voice-indicator speaking',
        text: 'Ascolta la risposta...',
        mode: 'waveform',
      };
    }
    if (isListening) {
      return {
        className: 'voice-indicator listening',
        icon: isMuted ? '🔇' : '🎤',
        text: isMuted ? 'Microfono disattivato' : 'Parla liberamente',
        mode: 'icon',
      };
    }
    if (conversationActive) {
      return {
        className: 'voice-indicator active',
        icon: '💬',
        text: 'Connesso',
        mode: 'icon',
      };
    }
    return {
      className: 'voice-indicator connecting',
      icon: '⏳',
      text: 'Connessione...',
      mode: 'icon',
    };
  };

  const state = getIndicatorState();

  const handleMuteToggle = () => {
    setIsMuted((prev) => !prev);
    // Note: Actual mic muting would require toggling the audio track via Vapi.
    // For now this is a UI toggle that can be wired to vapi.setMuted() later.
  };

  return (
    <div className="voice-indicator-container">
      <div className={state.className}>
        {state.mode === 'waveform' ? (
          <div className="waveform">
            {waveHeights.map((h, i) => (
              <div
                key={i}
                className={`waveform-bar${volumeLevel < 0.05 ? ' idle' : ''}`}
                style={volumeLevel >= 0.05 ? { height: `${h}px` } : undefined}
              />
            ))}
          </div>
        ) : (
          <span className="voice-icon">{state.icon}</span>
        )}

        {/* Mute toggle (only when listening) */}
        {isListening && (
          <button
            className={`mute-button${isMuted ? ' muted' : ''}`}
            onClick={handleMuteToggle}
            aria-label={isMuted ? 'Riattiva microfono' : 'Disattiva microfono'}
          >
            {isMuted ? '🔇' : '🎙️'}
          </button>
        )}
      </div>
      <p className="voice-text">{state.text}</p>
    </div>
  );
}

export default VoiceIndicator;
