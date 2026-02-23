import React, { useRef, useMemo, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ZapparCamera,
  ImageTracker,
  ZapparCanvas
} from '@zappar/zappar-react-three-fiber';
import { useAppStore } from '../stores/appStore';
import { useVapi } from '../hooks/useVapi';
import { AVATAR_CONFIG, BEAM_CONFIG } from '../config/constants';
import { TalkingHeadAvatar } from './TalkingHeadAvatar';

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
      <mesh ref={ringRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER, BEAM_CONFIG.RING_OUTER, 64]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={BEAM_CONFIG.RING_OPACITY} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER - 0.05, BEAM_CONFIG.RING_INNER, 6]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={beamRef} position={[0, BEAM_CONFIG.HEIGHT / 2, 0]}>
        <cylinderGeometry args={[BEAM_CONFIG.TOP_RADIUS, BEAM_CONFIG.BOTTOM_RADIUS, BEAM_CONFIG.HEIGHT, 32, 1, true]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={BEAM_CONFIG.OPACITY} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[0.2, 0.4, 0.6, 0.8].map((y, i) => (
        <FloatingParticle key={i} baseY={y} index={i} />
      ))}
    </group>
  );
}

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

function ARScene() {
  const { isTracking, onImageFound, onImageLost, avatarVisible } = useAppStore();
  const { isInitialized, startConversation, vapi } = useVapi();

  const conversationStartedRef = useRef(false);
  const isVisibleRef = useRef(false);

  const targetFile = '/assets/business-card.zpt';

  // Auto-start conversation when tracking begins
  useEffect(() => {
    if (isTracking && isInitialized && !conversationStartedRef.current) {
      console.log('[AR] Auto-starting conversation...');
      conversationStartedRef.current = true;
      startConversation();
    }
  }, [isTracking, isInitialized, startConversation]);

  const handleVisible = useCallback((anchor) => {
    if (isVisibleRef.current) return;
    console.log('[AR] Image visible');
    isVisibleRef.current = true;
    onImageFound();
  }, [onImageFound]);

  const handleNotVisible = useCallback((anchor) => {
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
        <TalkingHeadAvatar visible={avatarVisible} vapiInstance={vapi} />
      </ImageTracker>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 4, 3]} intensity={1.0} />
      <pointLight position={[0, 1.5, 0.5]} color={BEAM_CONFIG.COLOR} intensity={1.5} distance={3} />
    </>
  );
}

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
