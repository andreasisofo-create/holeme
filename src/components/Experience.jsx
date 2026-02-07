import React, { useEffect, Suspense } from 'react';
import { ZapparCamera, ImageTracker, ZapparCanvas, Loader } from "@zappar/zappar-react-three-fiber";
import { useAppStore } from '../stores/appStore';
import { useVapi } from '../hooks/useVapi';
import { Avatar3D } from './Avatar3D';
import { VerticalLightBeam } from './VerticalLightBeam';

export function Experience() {
    const { onImageFound, onImageLost } = useAppStore();
    const { start, stop, isSessionActive } = useVapi();

    // Auto-start Vapi quando l'immagine viene trovata (opzionale, o start all'inizio?)
    // La guida dice: "Vapi parte automaticamente".
    // Possiamo farlo partire subito al mount per "preriscaldare", 
    // oppure quando si vede il target.
    // Facciamolo partire quando si vede il target per risparmiare costi se l'utente non inquadra.
    // MA attenzione: Vapi ha un tempo di connessione.
    // Meglio: connect subito, un-mute quando target found? 
    // Vapi web SDK non ha un mute facile del microfono lato server, ma possiamo gestirlo noi.
    // Per semplicità V2: Start quando found, Stop quando lost (o keep alive?)
    // Keep alive è meglio per evitare latenza ri-connessione.

    // Per ora: Start manuale o auto al mount?
    // Facciamo auto-start al mount della Experience (dopo i permessi).
    useEffect(() => {
        if (!isSessionActive) {
            console.log("🗣️ Auto-starting Vapi session...");
            start();
        }
        // Cleanup? No, lasciamo attivo per ora.
    }, [start, isSessionActive]);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ZapparCanvas>
                <ZapparCamera />

                {/* Loader 3D di Zappar (spinner) */}
                <Loader />

                <ImageTracker
                    targetImage="./biglietto_visita.zpt"
                    onVisible={() => {
                        console.log("👁️ Target Found");
                        onImageFound();
                        // Se Vapi non è attivo, start? (Gestito sopra)
                    }}
                    onNotVisible={() => {
                        console.log("🙈 Target Lost");
                        onImageLost();
                    }}
                >
                    {/* Gruppo Contenitore AR */}
                    {/* Ruotato o posizionato secondo necessità. 
                        Avatar3D ha già position=[0,-1,0] per i piedi.
                    */}
                    <Suspense fallback={null}>
                        <Avatar3D />
                        {/* <VerticalLightBeam position={[0, -1, 0]} color="#00ffff" /> */}
                    </Suspense>

                </ImageTracker>

                {/* LUCI: Fondamentali per il 3D (altrimenti è nero) */}
                <directionalLight position={[2.5, 8, 5]} intensity={1.5} castShadow />
                <ambientLight intensity={0.6} />
                <pointLight position={[-2, 2, 2]} intensity={1} color="#ffeebb" />

            </ZapparCanvas>
        </div>
    );
}
