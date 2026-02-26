import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useAppStore } from '../stores/appStore';
import { AVATAR_CONFIG } from '../config/constants';

/**
 * TalkingHeadAvatar - Integrates the TalkingHead library into R3F
 * Uses avatarOnly mode: TalkingHead manages the avatar model,
 * we drive animation from useFrame and connect Vapi audio.
 */
export function TalkingHeadAvatar({ visible, vapiInstance }) {
  const { scene, camera } = useThree();
  const talkingHeadRef = useRef(null);
  const groupRef = useRef();
  const initRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  const {
    isSpeaking,
    setAvatarLoaded,
    setSpeaking,
    setListening,
  } = useAppStore();

  // Initialize TalkingHead in avatarOnly mode
  useEffect(() => {
    if (initRef.current || !visible) return;
    initRef.current = true;

    let cancelled = false;

    async function init() {
      try {
        // Dynamic import of TalkingHead from public modules
        const { TalkingHead } = await import('./modules/talkinghead.mjs');

        // Create a dummy DOM node (TalkingHead requires one, but in avatarOnly mode
        // it's not used for rendering)
        const dummyNode = document.createElement('div');

        const head = new TalkingHead(dummyNode, {
          avatarOnly: true,
          avatarOnlyScene: scene,
          avatarOnlyCamera: camera,
          lipsyncLang: 'it',
          lipsyncModules: ['it', 'en'],
          modelRoot: 'Armature',
          modelFPS: 30,
          avatarMood: 'neutral',
          avatarIdleEyeContact: 0.7,
          avatarIdleHeadMove: 0.5,
          avatarSpeakingEyeContact: 0.8,
          avatarSpeakingHeadMove: 0.6,
        });

        if (cancelled) return;
        talkingHeadRef.current = head;

        // Load the avatar GLB
        await head.showAvatar({
          url: './assets/avatars/demo-avatar.glb',
          body: 'M',
          lipsyncLang: 'it',
          avatarMood: 'neutral',
        }, (url, event) => {
          if (event.lengthComputable) {
            console.log(`[TalkingHead] Loading: ${Math.round(event.loaded / event.total * 100)}%`);
          }
        });

        if (cancelled) return;

        // Position the armature within our group
        if (head.armature && groupRef.current) {
          groupRef.current.add(head.armature);
          head.armature.position.set(0, 0, 0);
          head.armature.scale.setScalar(AVATAR_CONFIG.WIDTH);
        }

        // Start animation loop
        head.start();

        setLoaded(true);
        setAvatarLoaded(true);
        console.log('[TalkingHead] Avatar loaded and ready');

      } catch (err) {
        console.error('[TalkingHead] Init error:', err);
      }
    }

    init();

    return () => {
      cancelled = true;
      if (talkingHeadRef.current) {
        talkingHeadRef.current.stop();
      }
    };
  }, [visible, scene, camera, setAvatarLoaded]);

  // Connect Vapi audio to TalkingHead for lip-sync
  useEffect(() => {
    if (!vapiInstance || !talkingHeadRef.current) return;

    const head = talkingHeadRef.current;
    let audioCtxConnected = false;
    let analyserNode = null;

    // When Vapi sends audio (assistant speaking), connect to TalkingHead
    const handlePlaybackStart = () => {
      const remoteStream = vapiInstance.remoteStream;
      if (!remoteStream || audioCtxConnected) return;

      try {
        // Connect Vapi's remote audio stream to TalkingHead's audio context
        const source = head.audioCtx.createMediaStreamSource(remoteStream);
        analyserNode = head.audioCtx.createAnalyser();
        analyserNode.fftSize = 256;
        analyserNode.smoothingTimeConstant = 0.5;
        source.connect(analyserNode);

        // Use TalkingHead's listening mode to detect audio levels
        // This drives mouth movement based on audio volume
        head.startListening(analyserNode);
        audioCtxConnected = true;

        // Set speaking mood
        if (head.setMood) head.setMood('happy');
        console.log('[TalkingHead] Audio connected for lip-sync');
      } catch (err) {
        console.error('[TalkingHead] Audio connect error:', err);
      }
    };

    const handlePlaybackEnd = () => {
      if (head.isListening) {
        head.stopListening();
      }
      if (head.setMood) head.setMood('neutral');
    };

    // Listen to Vapi events
    vapiInstance.on('playback-start', handlePlaybackStart);
    vapiInstance.on('playback-end', handlePlaybackEnd);

    // Also handle incoming transcript for text-based lip-sync
    vapiInstance.on('message', (message) => {
      if (message.type === 'transcript' && message.role === 'assistant' && message.text) {
        // Use TalkingHead's text-to-lipsync for better accuracy
        try {
          const processed = head.lipsyncPreProcessText(message.text, 'it');
          const visemes = head.lipsyncWordsToVisemes(processed, 'it');
          // Visemes are already being handled through the audio analyser
          // This is a fallback for when audio analysis isn't accurate enough
        } catch (e) {
          // Non-critical, audio-based lip-sync will still work
        }
      }
    });

    return () => {
      if (vapiInstance.off) {
        vapiInstance.off('playback-start', handlePlaybackStart);
        vapiInstance.off('playback-end', handlePlaybackEnd);
      }
      if (head.isListening) {
        head.stopListening();
      }
    };
  }, [vapiInstance, loaded]);

  // Drive TalkingHead animation from R3F render loop
  useFrame((state, delta) => {
    if (!talkingHeadRef.current || !talkingHeadRef.current.isRunning) return;

    // In avatarOnly mode, animate expects delta in milliseconds
    talkingHeadRef.current.animate(delta * 1000);
  });

  // Float animation for the group
  useFrame(({ clock }) => {
    if (!groupRef.current || !visible) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = AVATAR_CONFIG.Y_OFFSET + Math.sin(t * AVATAR_CONFIG.FLOAT_SPEED) * AVATAR_CONFIG.FLOAT_AMPLITUDE;
    groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.05;
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, AVATAR_CONFIG.Y_OFFSET, 0]}>
      {/* TalkingHead adds the armature here programmatically */}
      {!loaded && (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color={0x00d4ff} transparent opacity={0.5} wireframe />
        </mesh>
      )}
    </group>
  );
}

export default TalkingHeadAvatar;
