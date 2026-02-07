import { useEffect, useRef, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Mappa semplificata: Volume -> Viseme principale (Aperto/Chiuso)
// In futuro qui si può integrare un FFT analyzer per le formanti (A, E, O, etc.)
export function useLipSync(remoteAudioTrack) {
    const analyserRef = useRef(null);
    const dataArrayRef = useRef(null);
    const audioContextRef = useRef(null);
    const sourceRef = useRef(null);

    // Valori correnti di animazione (disponibili al render loop)
    const lipsyncValues = useRef({
        viseme_aa: 0,
        viseme_E: 0,
        viseme_O: 0,
        smile: 0, // Un po' di sorriso random quando parla
    });

    // Setup analizzatore audio
    useEffect(() => {
        if (!remoteAudioTrack) return;

        console.log("🎤 Inizializzazione LipSync su track Vapi");

        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;

        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const bufferLength = analyser.frequencyBinCount;
        dataArrayRef.current = new Uint8Array(bufferLength);

        // Crea stream sorgente dal track Vapi
        const stream = new MediaStream([remoteAudioTrack]);
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser); // Collega solo all'analizzatore (l'audio si sente già dal tag <audio> o Vapi)
        sourceRef.current = source;

        // Cleanup
        return () => {
            // Non chiudiamo l'audiocontext globale per evitare conflitti, ma scolleghiamo i nodi
            source.disconnect();
            // audioContext.close(); // Opzionale
        };

    }, [remoteAudioTrack]);

    // Funzione da chiamare nel useFrame del componente 3D
    // Restituisce un oggetto con i valori dei blendshapes normalizzati (0-1)
    const update = useCallback(() => {
        if (!analyserRef.current || !dataArrayRef.current) return lipsyncValues.current;

        // Leggi dati frequenza (o time domain per volume puro)
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);

        // Calcola volume medio (RMS approssimato)
        let sum = 0;
        // Concentriamoci sulle frequenze vocali (es. bin 5 a 50 su 128)
        const low = 5;
        const high = 60;
        for (let i = low; i < high; i++) {
            sum += dataArrayRef.current[i];
        }
        const average = sum / (high - low);
        const volume = Math.min(1, average / 100); // Normalizza 0-1 (aggiusta soglia)

        // Smoothing (Lerp) per evitare scatti
        // Target: se volume > soglia apri bocca 'aa', altrimenti chiudi
        // Possiamo aggiungere variazione per E, O in base a frequenze (semplice)

        const targetOpen = volume > 0.1 ? volume * 1.5 : 0; // Amplifica un po'

        // Applica smoothing
        lipsyncValues.current.viseme_aa = THREE.MathUtils.lerp(lipsyncValues.current.viseme_aa, Math.min(1, targetOpen), 0.3);

        // Random micro-movements per vivacità
        // lipsyncValues.current.viseme_E = ...

        return lipsyncValues.current;
    }, []);

    return {
        update
    };
}
