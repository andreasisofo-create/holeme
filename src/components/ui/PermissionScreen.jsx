import React from 'react';
import { useAppStore } from '../../stores/appStore';

export function PermissionScreen() {
    const { startExperience } = useAppStore();

    return (
        <div className="permission-screen">
            <div className="permission-content">
                <div className="logo">
                    <div className="logo-icon">👤</div>
                    <h1>HoloMe</h1>
                </div>

                <p className="description">
                    Inquadra un biglietto da visita per vedere l'avatar olografico prendere vita
                </p>

                <div className="requirements">
                    <p>Per funzionare, HoloMe ha bisogno di:</p>
                    <ul>
                        <li>📷 Accesso alla fotocamera</li>
                        <li>🎤 Accesso al microfono</li>
                    </ul>
                </div>

                <button
                    className="start-button"
                    onClick={startExperience}
                >
                    Continua
                </button>

                <p className="hint">
                    Funziona meglio con una buona illuminazione
                </p>
            </div>
        </div>
    );
}
