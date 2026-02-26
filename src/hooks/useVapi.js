import { useEffect, useRef, useCallback, useState } from 'react';
import Vapi from '@vapi-ai/web';
import { useAppStore } from '../stores/appStore';
import { VAPI_DEFAULT_CONFIG } from '../config/constants';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 3000;

export function useVapi() {
  const vapiRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const startedRef = useRef(false);
  const retryCountRef = useRef(0);

  const {
    setListening,
    setSpeaking,
    setVolumeLevel,
    setError,
    setConversationActive
  } = useAppStore();

  // Initialize Vapi
  useEffect(() => {
    const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;

    if (!publicKey) {
      console.warn('[Vapi] Public key not configured');
      return;
    }

    try {
      vapiRef.current = new Vapi(publicKey);
      const vapi = vapiRef.current;

      vapi.on('call-start', () => {
        console.log('[Vapi] Call started');
        retryCountRef.current = 0; // reset retries on success
        setConversationActive(true);
        setListening(true);
      });

      vapi.on('call-end', () => {
        console.log('[Vapi] Call ended');
        setListening(false);
        setSpeaking(false);
        setConversationActive(false);
        setVolumeLevel(0);
        startedRef.current = false;
      });

      vapi.on('speech-start', () => {
        console.log('[Vapi] User speaking');
        setSpeaking(false);
        setListening(true);
      });

      vapi.on('speech-end', () => {
        console.log('[Vapi] User stopped');
      });

      vapi.on('message', (message) => {
        if (message.type === 'transcript' && message.role === 'assistant') {
          // Assistant is generating response
        }
      });

      // Track when assistant speaks (for lip-sync)
      vapi.on('playback-start', () => {
        console.log('[Vapi] Assistant speaking');
        setSpeaking(true);
        setListening(false);
      });

      vapi.on('playback-end', () => {
        console.log('[Vapi] Assistant done speaking');
        setSpeaking(false);
        setListening(true);
      });

      // Throttle volume updates to avoid excessive re-renders
      let lastVolumeUpdate = 0;
      vapi.on('volume-level', (volume) => {
        const now = Date.now();
        if (now - lastVolumeUpdate > 100) {
          lastVolumeUpdate = now;
          setVolumeLevel(volume);
        }
      });

      vapi.on('error', (error) => {
        console.error('[Vapi] Error:', error);
        // On connection error, allow retry
        startedRef.current = false;
      });

      setIsInitialized(true);
      console.log('[Vapi] Initialized');

    } catch (error) {
      console.error('[Vapi] Init error:', error);
      setError('Cannot initialize voice system');
    }

    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
        vapiRef.current = null;
      }
    };
  }, []);

  // Start conversation with automatic retry on failure
  const startConversation = useCallback(async () => {
    if (!vapiRef.current || startedRef.current) {
      return false;
    }

    const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

    const attemptStart = async (attempt) => {
      try {
        startedRef.current = true;

        if (assistantId && assistantId.trim() !== '') {
          console.log(`[Vapi] Starting with Assistant ID (attempt ${attempt + 1}/${MAX_RETRIES + 1})`);
          await vapiRef.current.start(assistantId);
        } else {
          console.log(`[Vapi] Starting with inline config (attempt ${attempt + 1}/${MAX_RETRIES + 1})`);
          await vapiRef.current.start(VAPI_DEFAULT_CONFIG);
        }

        retryCountRef.current = 0;
        return true;
      } catch (error) {
        console.error(`[Vapi] Start failed (attempt ${attempt + 1}):`, error.message || error);
        startedRef.current = false;

        // Retry if we haven't exceeded max retries
        if (attempt < MAX_RETRIES) {
          console.log(`[Vapi] Retrying in ${RETRY_DELAY_MS / 1000}s...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
          return attemptStart(attempt + 1);
        }

        console.error('[Vapi] All retry attempts failed');
        return false;
      }
    };

    return attemptStart(0);
  }, []);

  // Stop conversation
  const stopConversation = useCallback(() => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      setConversationActive(false);
      startedRef.current = false;
    }
  }, [setConversationActive]);

  // Get remote audio stream (for lip-sync)
  const getRemoteAudioStream = useCallback(() => {
    return vapiRef.current?.remoteStream || null;
  }, []);

  return {
    isInitialized,
    startConversation,
    stopConversation,
    getRemoteAudioStream,
    vapi: vapiRef.current
  };
}
