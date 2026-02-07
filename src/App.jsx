import React, { useState } from 'react';
import { useAppStore } from './stores/appStore';
import { Experience } from './components/Experience';
import { PermissionScreen } from './components/ui/PermissionScreen';
import { StatusBar } from './components/ui/StatusBar';
// PushToTalk removed
import { DebugConsole } from './components/DebugConsole';
import { useVapi } from './hooks/useVapi'; // Import useVapi
import './index.css';

function ControlButton() {
    const { start, isSessionActive } = useVapi();
    const [started, setStarted] = useState(false);

    if (started) return null; // Hide after starting

    return (
        <div style={{
            position: 'absolute',
            bottom: '80px', // Higher than debug console
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000
        }}>
            <button
                onClick={() => {
                    console.log("👆 User clicked Start Audio");
                    start();
                    setStarted(true);
                }}
                style={{
                    padding: '12px 24px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '24px',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                    fontSize: '16px',
                    cursor: 'pointer'
                }}
            >
                Attiva Audio 🎤 (v9)
            </button>
        </div>
    );
}

function App() {
    const { appState, error } = useAppStore();

    if (error) {
        return (
            <div className="error-screen">
                <h2>⚠️ Errore</h2>
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                    Riprova
                </button>
            </div>
        );
    }

    if (appState === 'permission') {
        return <PermissionScreen />;
    }

    return (
        <div className="app">
            <Experience />
            <StatusBar />
            {/* PushToTalk removed - Continuous conversation */}

            <ControlButton />

            {/* Debug Console kept but minimized visually if needed by component itself */}
            {/* DebugConsole removed */}
        </div>
    );
}

export default App;
