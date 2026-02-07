import React, { useState, useEffect } from 'react';

const LOG_EVENT = 'debug-log';

export const logToDebug = (type, ...args) => {
    const message = args.map(arg =>
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
    ).join(' ');

    window.dispatchEvent(new CustomEvent(LOG_EVENT, {
        detail: { type, message, timestamp: new Date().toISOString().split('T')[1].slice(0, -1) }
    }));

    // Also log to regular console
    if (type === 'error') console.error(...args);
    else console.log(...args);
};

export function DebugConsole() {
    const [logs, setLogs] = useState([]);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleLog = (e) => {
            setLogs(prev => [...prev, e.detail].slice(-50)); // Keep last 50 logs
        };

        window.addEventListener(LOG_EVENT, handleLog);

        // Override console methods to capture all logs
        const originalLog = console.log;
        const originalError = console.error;

        console.log = (...args) => {
            originalLog(...args);
            const message = args.map(arg =>
                typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
            ).join(' ');
            window.dispatchEvent(new CustomEvent(LOG_EVENT, {
                detail: { type: 'log', message, timestamp: new Date().toISOString().split('T')[1].slice(0, -1) }
            }));
        };

        console.error = (...args) => {
            originalError(...args);
            const message = args.map(arg =>
                typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
            ).join(' ');
            window.dispatchEvent(new CustomEvent(LOG_EVENT, {
                detail: { type: 'error', message, timestamp: new Date().toISOString().split('T')[1].slice(0, -1) }
            }));
        };

        return () => {
            window.removeEventListener(LOG_EVENT, handleLog);
            console.log = originalLog;
            console.error = originalError;
        };
    }, []);

    if (!isVisible) {
        return (
            <button
                onClick={() => setIsVisible(true)}
                style={{
                    position: 'fixed',
                    bottom: '10px',
                    left: '10px',
                    zIndex: 99999,
                    background: 'rgba(0,0,0,0.5)',
                    color: '#0f0',
                    border: '1px solid #0f0',
                    padding: '5px 10px',
                    fontSize: '12px'
                }}
            >
                🐞 Debug
            </button>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '50vh', // Half screen
            background: 'rgba(0,0,0,0.85)',
            zIndex: 99999,
            overflowY: 'auto',
            padding: '10px',
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#0f0',
            pointerEvents: 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <strong>System Logs</strong>
                <button onClick={() => setIsVisible(false)} style={{ background: '#333', color: 'white', border: 'none', padding: '2px 8px' }}>Close</button>
            </div>
            {logs.map((log, i) => (
                <div key={i} style={{ marginBottom: '4px', borderBottom: '1px solid #333', color: log.type === 'error' ? '#ff5555' : '#0f0' }}>
                    <span style={{ color: '#888' }}>[{log.timestamp}]</span> {log.message}
                </div>
            ))}
        </div>
    );
}
