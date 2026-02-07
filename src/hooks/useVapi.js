import { useEffect, useRef, useCallback, useState } from 'react';
import Vapi from '@vapi-ai/web';
import { useAppStore } from '../stores/appStore';

export function useVapi() {
    const vapiRef = useRef(null);
    const { setListening, setSpeaking, setVolumeLevel, setError } = useAppStore();

    useEffect(() => {
        const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
        if (!publicKey) {
            console.warn('VAPI public key non configurata');
            return;
        }

        vapiRef.current = new Vapi(publicKey);
        const vapi = vapiRef.current;

        // Eventi
        vapi.on('call-start', () => {
            console.log('Chiamata iniziata');
        });

        vapi.on('call-end', () => {
            console.log('Chiamata terminata');
            setListening(false);
            setSpeaking(false);
        });

        vapi.on('speech-start', () => {
            setSpeaking(true);
        });

        vapi.on('speech-end', () => {
            setSpeaking(false);
        });

        vapi.on('volume-level', (volume) => {
            setVolumeLevel(volume);
        });

        vapi.on('error', (error) => {
            console.error('Errore Vapi:', error);
            setError(error.message);
        });

        return () => {
            if (vapiRef.current) {
                vapiRef.current.stop();
            }
        };
    }, []);

    const startConversation = useCallback(async () => {
        if (!vapiRef.current) return;

        const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

        try {
            if (assistantId) {
                await vapiRef.current.start(assistantId);
            } else {
                // Config inline per demo
                await vapiRef.current.start({
                    transcriber: {
                        provider: 'deepgram',
                        model: 'nova-2',
                        language: 'it'
                    },
                    model: {
                        provider: 'openai',
                        model: 'gpt-4o-mini',
                        messages: [{
                            role: 'system',
                            content: `Sei un assistente virtuale italiano amichevole e professionale. 
                       Rispondi in modo conciso e naturale. 
                       Ti presenti come l'avatar digitale del proprietario del biglietto da visita.
                       Puoi fornire informazioni di contatto e rispondere a domande generali.`
                        }]
                    },
                    voice: {
                        provider: '11labs',
                        voiceId: 'pNInz6obpgDQGcFmaJgB' // Voce italiana
                    },
                    firstMessage: 'Ciao! Sono il tuo assistente virtuale. Come posso aiutarti?'
                });
            }
        } catch (error) {
            console.error('Errore start conversazione:', error);
            setError(error.message);
        }
    }, []);

    const stopConversation = useCallback(() => {
        if (vapiRef.current) {
            vapiRef.current.stop();
        }
    }, []);

    const setMuted = useCallback((muted) => {
        if (vapiRef.current) {
            vapiRef.current.setMuted(muted);
            setListening(!muted);
        }
    }, []);

    const [remoteAudioTrack, setRemoteAudioTrack] = useState(null);

    // Bridge Audio: Estrazione track da Vapi
    useEffect(() => {
        if (!vapiRef.current) return;
        const vapi = vapiRef.current;

        const extractAudioTrack = () => {
            console.log('🎯 Tentativo estrazione audio track da Vapi...');

            // Metodo 1: Accesso diretto via vapi.call (se esposto)
            try {
                if (vapi.call && typeof vapi.call.participants === 'function') {
                    const participants = vapi.call.participants();
                    const remoteParticipant = Object.values(participants).find(p => !p.local);

                    if (remoteParticipant?.tracks?.audio) {
                        const track = remoteParticipant.tracks.audio.track;
                        console.log('✅ Metodo 1: Track trovato via call.participants');
                        setRemoteAudioTrack(track);
                        return;
                    }
                }
            } catch (e) {
                console.log('⚠️ Metodo 1 fallito:', e.message);
            }

            // Metodo 2: Intercettare MediaStream via getUserMedia hook
            try {
                const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
                navigator.mediaDevices.getUserMedia = async (constraints) => {
                    const stream = await originalGetUserMedia(constraints);
                    // Questo cattura il nostro stream, non quello remoto
                    return stream;
                };
            } catch (e) {
                console.log('⚠️ Metodo 2 non applicabile');
            }

            // Metodo 3: Polling su vapi internals (fallback aggressivo)
            const pollInterval = setInterval(() => {
                try {
                    // Cerca proprietà nascoste che potrebbero contenere stream
                    const possibleKeys = ['_call', 'callObject', 'dailyCall', 'webrtc'];
                    for (const key of possibleKeys) {
                        if (vapi[key]?.participants) {
                            const participants = vapi[key].participants();
                            const remote = Object.values(participants).find(p => !p.local);
                            if (remote?.tracks?.audio?.track) {
                                console.log(`✅ Metodo 3: Track trovato via ${key}`);
                                setRemoteAudioTrack(remote.tracks.audio.track);
                                clearInterval(pollInterval);
                                return;
                            }
                        }
                    }
                } catch (e) {
                    // Silent fail durante polling
                }
            }, 500);

            // Cleanup polling dopo 10 secondi
            setTimeout(() => clearInterval(pollInterval), 10000);
        };

        vapi.on('call-start', extractAudioTrack);

        // Metodo 4: Event listener custom (se Vapi lo supporta)
        const handleTrackStarted = (track) => {
            if (track.kind === 'audio') {
                console.log('✅ Metodo 4: Track ricevuto via evento track-started');
                setRemoteAudioTrack(track);
            }
        };

        if (typeof vapi.on === 'function') {
            vapi.on('track-started', handleTrackStarted);
        }

        return () => {
            vapi.off('call-start', extractAudioTrack);
            if (typeof vapi.off === 'function') {
                vapi.off('track-started', handleTrackStarted);
            }
        };
    }, []);

    return {
        start: startConversation,
        stop: stopConversation,
        startConversation,
        stopConversation,
        setMuted,
        isSessionActive: !!vapiRef.current, // Semplificazione per ora
        vapi: vapiRef.current,
        remoteAudioTrack
    };
}
