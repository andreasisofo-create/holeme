import React from 'react';
import { useAppStore } from '../../stores/appStore';

export function StatusBar() {
    const { appState, isTracking, isListening, isSpeaking } = useAppStore();

    const getStatusText = () => {
        if (isSpeaking) return '🗣️ Avatar sta parlando...';
        if (isListening) return '🎤 Ti sto ascoltando...';
        if (isTracking) return '✅ Biglietto rilevato';
        if (appState === 'scanning') return '📷 Inquadra il biglietto da visita';
        return '';
    };

    const statusText = getStatusText();
    if (!statusText) return null;

    return (
        <div className={`status-bar ${isTracking ? 'tracking' : ''}`}>
            {statusText}
        </div>
    );
}
