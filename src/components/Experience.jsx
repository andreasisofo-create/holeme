import React, { useRef, useMemo, useCallback, useEffect, useState, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  ZapparCamera,
  ImageTracker,
  ZapparCanvas
} from '@zappar/zappar-react-three-fiber';
import { useAppStore } from '../stores/appStore';
import { useVapi } from '../hooks/useVapi';
import { AVATAR_CONFIG, BEAM_CONFIG, HOLOGRAM_CONFIG } from '../config/constants';
import { createHologramMaterial } from '../shaders/HologramMaterial';

/* ─── Holographic Beam ─── */
function HoloBeam({ visible }) {
  const beamRef = useRef();
  const ringRef = useRef();
  const innerRingRef = useRef();

  useFrame(({ clock }) => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (beamRef.current) {
      beamRef.current.rotation.y = t * 0.5;
      beamRef.current.material.opacity = BEAM_CONFIG.OPACITY + Math.sin(t * 2) * 0.03;
    }
    if (ringRef.current) {
      ringRef.current.material.opacity = BEAM_CONFIG.RING_OPACITY + Math.sin(t * 3) * 0.1;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = t * 1.5;
    }
  });

  if (!visible) return null;

  return (
    <group>
      {/* Base ring */}
      <mesh ref={ringRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER, BEAM_CONFIG.RING_OUTER, 64]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={BEAM_CONFIG.RING_OPACITY} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner rotating ring */}
      <mesh ref={innerRingRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER - 0.05, BEAM_CONFIG.RING_INNER, 6]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* Cone beam */}
      <mesh ref={beamRef} position={[0, BEAM_CONFIG.HEIGHT / 2, 0]}>
        <cylinderGeometry args={[BEAM_CONFIG.TOP_RADIUS, BEAM_CONFIG.BOTTOM_RADIUS, BEAM_CONFIG.HEIGHT, 32, 1, true]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={BEAM_CONFIG.OPACITY} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Floating particles */}
      {[0.2, 0.4, 0.6, 0.8].map((y, i) => (
        <FloatingParticle key={i} baseY={y} index={i} />
      ))}
    </group>
  );
}

/* ─── Floating Particle ─── */
function FloatingParticle({ baseY, index }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + index * 1.5;
    ref.current.position.y = baseY + Math.sin(t * 2) * 0.05;
    ref.current.position.x = Math.sin(t * 1.3 + index) * 0.08;
    ref.current.position.z = Math.cos(t * 1.1 + index) * 0.08;
    ref.current.material.opacity = 0.4 + Math.sin(t * 3) * 0.3;
  });
  return (
    <mesh ref={ref} position={[0, baseY, 0]}>
      <sphereGeometry args={[0.015, 8, 8]} />
      <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.5} />
    </mesh>
  );
}

/* ─── GLB Avatar with Hologram Shader ─── */
function HologramAvatar({ visible, isSpeaking, volumeLevel }) {
  const groupRef = useRef();
  const materialsRef = useRef([]);
  const mixerRef = useRef(null);

  // Load GLB model
  const { scene, animations } = useGLTF('/assets/avatars/demo-avatar.glb');

  // Clone scene & apply hologram materials
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);

    // Deep clone materials to avoid shared state
    const mats = [];
    clone.traverse((child) => {
      if (child.isMesh) {
        const originalMap = child.material?.map || null;
        const holoMat = createHologramMaterial({
          map: originalMap,
          tintColor: HOLOGRAM_CONFIG.TINT_COLOR,
          scanlineFrequency: HOLOGRAM_CONFIG.SCANLINE_FREQUENCY,
          scanlineSpeed: HOLOGRAM_CONFIG.SCANLINE_SPEED,
          glowIntensity: HOLOGRAM_CONFIG.GLOW_INTENSITY,
          baseOpacity: HOLOGRAM_CONFIG.BASE_OPACITY,
        });
        child.material = holoMat;
        mats.push(holoMat);
      }
    });
    materialsRef.current = mats;

    return clone;
  }, [scene]);

  // Setup animations if any
  useEffect(() => {
    if (animations.length > 0 && clonedScene) {
      const mixer = new THREE.AnimationMixer(clonedScene);
      // Play idle animation (usually the first one)
      const idleClip = animations[0];
      if (idleClip) {
        const action = mixer.clipAction(idleClip);
        action.play();
      }
      mixerRef.current = mixer;

      return () => {
        mixer.stopAllAction();
        mixer.uncacheRoot(clonedScene);
      };
    }
  }, [animations, clonedScene]);

  // Drive hologram shader time + animation mixer + float
  useFrame(({ clock }, delta) => {
    if (!visible) return;
    const t = clock.getElapsedTime();

    // Update hologram shader uniforms
    materialsRef.current.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });

    // Update animation mixer
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

    // Floating animation
    if (groupRef.current) {
      groupRef.current.position.y =
        AVATAR_CONFIG.Y_OFFSET +
        Math.sin(t * AVATAR_CONFIG.FLOAT_SPEED) * AVATAR_CONFIG.FLOAT_AMPLITUDE;
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.05;

      // Subtle scale pulse when speaking
      if (isSpeaking) {
        const speakPulse = 1.0 + Math.sin(t * 8) * 0.02 * Math.min(volumeLevel, 1);
        groupRef.current.scale.setScalar(AVATAR_CONFIG.WIDTH * speakPulse);
      } else {
        groupRef.current.scale.setScalar(AVATAR_CONFIG.WIDTH);
      }
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, AVATAR_CONFIG.Y_OFFSET, 0]} scale={AVATAR_CONFIG.WIDTH}>
      <primitive object={clonedScene} />
    </group>
  );
}

/* ─── Fallback placeholder while GLB loads ─── */
function AvatarLoadingIndicator({ visible }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current || !visible) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 2;
    ref.current.position.y = AVATAR_CONFIG.Y_OFFSET + Math.sin(t * 2) * 0.05;
  });

  if (!visible) return null;

  return (
    <mesh ref={ref} position={[0, AVATAR_CONFIG.Y_OFFSET, 0]}>
      <octahedronGeometry args={[0.12, 0]} />
      <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.6} wireframe />
    </mesh>
  );
}

/* ─── Main AR Scene ─── */
function ARScene() {
  const { isTracking, onImageFound, onImageLost, isSpeaking, volumeLevel, avatarVisible } = useAppStore();
  const { isInitialized, startConversation, vapi } = useVapi();

  const conversationStartedRef = useRef(false);
  const isVisibleRef = useRef(false);

  const targetFile = '/assets/business-card.zpt';

  // Auto-start conversation when tracking begins
  useEffect(() => {
    if (isTracking && isInitialized && !conversationStartedRef.current) {
      conversationStartedRef.current = true;
      const timer = setTimeout(() => {
        console.log('[AR] Auto-starting conversation...');
        startConversation().catch(err => {
          console.error('[AR] Conversation start failed:', err);
          conversationStartedRef.current = false;
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isTracking, isInitialized, startConversation]);

  const handleVisible = useCallback(() => {
    if (isVisibleRef.current) return;
    console.log('[AR] Image visible');
    isVisibleRef.current = true;
    onImageFound();
  }, [onImageFound]);

  const handleNotVisible = useCallback(() => {
    if (!isVisibleRef.current) return;
    console.log('[AR] Image not visible');
    isVisibleRef.current = false;
    onImageLost();
  }, [onImageLost]);

  return (
    <>
      <ZapparCamera />
      <ImageTracker
        targetImage={targetFile}
        onVisible={handleVisible}
        onNotVisible={handleNotVisible}
      >
        <HoloBeam visible={avatarVisible} />
        <Suspense fallback={<AvatarLoadingIndicator visible={avatarVisible} />}>
          <HologramAvatar
            visible={avatarVisible}
            isSpeaking={isSpeaking}
            volumeLevel={volumeLevel}
          />
        </Suspense>
      </ImageTracker>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 4, 3]} intensity={1.0} />
      <pointLight position={[0, 1.5, 0.5]} color={BEAM_CONFIG.COLOR} intensity={1.5} distance={3} />
    </>
  );
}

/* ─── Experience wrapper ─── */
export function Experience() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }}>
      <ZapparCanvas
        style={{ width: '100%', height: '100%' }}
        gl={{ alpha: true, antialias: true }}
      >
        <ARScene />
      </ZapparCanvas>
    </div>
  );
}

export default Experience;
