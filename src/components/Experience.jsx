import React, { useRef, useMemo, useCallback, useEffect, useState, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneWithSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  ZapparCamera,
  ImageTracker,
  ZapparCanvas
} from '@zappar/zappar-react-three-fiber';
import { useAppStore } from '../stores/appStore';
import { useVapi } from '../hooks/useVapi';
import { useVapiLipSync } from '../hooks/useVapiLipSync';
import { createIdleClip } from '../utils/createIdleClip';
import { AVATAR_CONFIG, BEAM_CONFIG } from '../config/constants';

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
      {/* Base ring — flat on the card surface (XY plane in ImageTracker) */}
      <mesh ref={ringRef} position={[0, 0, 0.01]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER, BEAM_CONFIG.RING_OUTER, 64]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={BEAM_CONFIG.RING_OPACITY} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner rotating ring */}
      <mesh ref={innerRingRef} position={[0, 0, 0.02]}>
        <ringGeometry args={[BEAM_CONFIG.RING_INNER - 0.05, BEAM_CONFIG.RING_INNER, 6]} />
        <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* Cone beam — pointing up from card (+Z in ImageTracker) */}
      <mesh ref={beamRef} position={[0, 0, BEAM_CONFIG.HEIGHT / 2]} rotation={[Math.PI / 2, 0, 0]}>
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
    ref.current.position.z = baseY + Math.sin(t * 2) * 0.05;
    ref.current.position.x = Math.sin(t * 1.3 + index) * 0.08;
    ref.current.position.y = Math.cos(t * 1.1 + index) * 0.08;
    ref.current.material.opacity = 0.4 + Math.sin(t * 3) * 0.3;
  });
  return (
    <mesh ref={ref} position={[0, 0, baseY]}>
      <sphereGeometry args={[0.015, 8, 8]} />
      <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.5} />
    </mesh>
  );
}

/* ─── Blink morph target names (lowercase) ─── */
const BLINK_NAMES = ['eyeblinkleft', 'eyeblinkright'];

/* ─── GLB Avatar with Hologram Shader ─── */
function HologramAvatar({ visible, isSpeaking, volumeLevel, getRemoteAudioStream }) {
  const groupRef = useRef();
  const mixerRef = useRef(null);
  const blinkTargetsRef = useRef([]);
  const nextBlinkRef = useRef(0);
  const blinkPhaseRef = useRef(-1);

  // Load GLB model
  const { scene, animations } = useGLTF('./assets/avatars/demo-avatar.glb');

  // Log GLB structure for debugging
  useEffect(() => {
    if (scene) {
      let meshCount = 0;
      let skinnedCount = 0;
      let boneCount = 0;
      const boneNames = [];
      const morphNames = [];
      scene.traverse((child) => {
        if (child.isMesh) meshCount++;
        if (child.isSkinnedMesh) skinnedCount++;
        if (child.isBone) {
          boneCount++;
          boneNames.push(child.name);
        }
        if (child.isMesh && child.morphTargetDictionary) {
          morphNames.push(...Object.keys(child.morphTargetDictionary));
        }
      });
      console.log(`[GLB] Loaded: ${meshCount} meshes, ${skinnedCount} skinned, ${boneCount} bones, ${animations.length} anims`);
      console.log(`[GLB] Bones: ${boneNames.join(', ')}`);
      console.log(`[GLB] Morphs (${morphNames.length}): ${morphNames.slice(0, 20).join(', ')}${morphNames.length > 20 ? '...' : ''}`);
    }
  }, [scene, animations]);

  // Clone scene using SkeletonUtils — keep original GLB materials
  const clonedScene = useMemo(() => {
    console.log('[Avatar] Cloning scene with SkeletonUtils...');
    const clone = cloneWithSkeleton(scene);
    let meshCount = 0;
    let skinnedCount = 0;
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        meshCount++;
      }
      if (child.isSkinnedMesh && child.skeleton) {
        skinnedCount++;
        const bones = child.skeleton.bones;
        const undefinedCount = bones.filter(b => !b).length;
        const validBones = bones.filter(b => !!b);
        console.log(`[Avatar] SkinnedMesh "${child.name}": ${bones.length} bones, ${undefinedCount} undefined`);
        if (undefinedCount > 0) {
          console.error(`[Avatar] SKELETON HAS ${undefinedCount} UNDEFINED BONES — clone may be broken!`);
          console.log('[Avatar] Valid bones:', validBones.map(b => b.name).join(', '));
        } else {
          console.log('[Avatar] First 15 bones:', bones.slice(0, 15).map(b => b.name).join(', '));
        }
        child.skeleton.calculateInverses();
        for (const bone of validBones) {
          bone.matrixAutoUpdate = true;
        }
      }
    });
    console.log(`[Avatar] Clone done: ${meshCount} meshes, ${skinnedCount} skinned`);
    return clone;
  }, [scene]);

  // Setup AnimationMixer with programmatic idle clip + discover blink targets
  useEffect(() => {
    if (!clonedScene) return;

    // AnimationMixer uses PropertyBinding → finds bones by NAME in scene tree
    const mixer = new THREE.AnimationMixer(clonedScene);
    const clip = createIdleClip();
    const action = mixer.clipAction(clip);
    action.play();
    mixerRef.current = mixer;

    // Discover blink morph targets
    const blinkTargets = [];
    clonedScene.traverse((child) => {
      if (!child.isMesh || !child.morphTargetDictionary || !child.morphTargetInfluences) return;
      const dict = child.morphTargetDictionary;
      for (const [key, index] of Object.entries(dict)) {
        if (BLINK_NAMES.includes(key.toLowerCase())) {
          blinkTargets.push({ influences: child.morphTargetInfluences, index, name: key });
        }
      }
    });
    blinkTargetsRef.current = blinkTargets;
    nextBlinkRef.current = 2 + Math.random() * 3;

    console.log(`[Avatar] AnimationMixer ready (clip: ${clip.duration}s, ${clip.tracks.length} tracks), blink targets: ${blinkTargets.map(b => b.name).join(', ') || 'none'}`);

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      mixerRef.current = null;
    };
  }, [clonedScene]);

  // FFT-based lip sync from Vapi audio stream
  useVapiLipSync(clonedScene, getRemoteAudioStream, volumeLevel, isSpeaking);

  // Animation loop: mixer update + blink + floating
  useFrame(({ clock }, delta) => {
    if (!visible) return;
    const t = clock.getElapsedTime();

    // Update AnimationMixer (idle body animation)
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

    // Blink: randomized timer, triangular curve 0→1→0 in ~150ms
    if (blinkTargetsRef.current.length > 0) {
      if (blinkPhaseRef.current < 0 && t > nextBlinkRef.current) {
        blinkPhaseRef.current = 0;
      }

      if (blinkPhaseRef.current >= 0) {
        blinkPhaseRef.current += delta * 8;

        let blinkValue;
        if (blinkPhaseRef.current < 0.5) {
          blinkValue = blinkPhaseRef.current * 2;
        } else {
          blinkValue = (1.0 - blinkPhaseRef.current) * 2;
        }
        blinkValue = Math.max(0, Math.min(1, blinkValue));

        for (const bt of blinkTargetsRef.current) {
          bt.influences[bt.index] = blinkValue;
        }

        if (blinkPhaseRef.current >= 1.0) {
          blinkPhaseRef.current = -1;
          nextBlinkRef.current = t + 3 + Math.random() * 3;
        }
      }
    }

    // Floating animation + speaking pulse
    if (groupRef.current) {
      groupRef.current.position.z =
        AVATAR_CONFIG.Y_OFFSET +
        Math.sin(t * AVATAR_CONFIG.FLOAT_SPEED) * AVATAR_CONFIG.FLOAT_AMPLITUDE;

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
    <group
      ref={groupRef}
      position={[0, 0, AVATAR_CONFIG.Y_OFFSET]}
      rotation={[Math.PI / 2, 0, 0]}
      scale={AVATAR_CONFIG.WIDTH}
    >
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
    ref.current.rotation.z = t * 2;
    ref.current.position.z = AVATAR_CONFIG.Y_OFFSET + Math.sin(t * 2) * 0.05;
  });

  if (!visible) return null;

  return (
    <mesh ref={ref} position={[0, 0, AVATAR_CONFIG.Y_OFFSET]}>
      <octahedronGeometry args={[0.12, 0]} />
      <meshBasicMaterial color={BEAM_CONFIG.COLOR} transparent opacity={0.6} wireframe />
    </mesh>
  );
}

/* ─── Error Boundary for 3D content ─── */
class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[SceneErrorBoundary] 3D render crashed:', error.message);
    console.error('[SceneErrorBoundary] Stack:', info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      // Render nothing in 3D — the camera feed keeps running
      return null;
    }
    return this.props.children;
  }
}

/* ─── Main AR Scene ─── */
function ARScene() {
  const { isTracking, onImageFound, onImageLost, isSpeaking, volumeLevel, avatarVisible } = useAppStore();
  const { isInitialized, startConversation, getRemoteAudioStream } = useVapi();

  const conversationStartedRef = useRef(false);
  const isVisibleRef = useRef(false);

  const targetFile = './assets/business-card.zpt';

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
        <SceneErrorBoundary>
          <HoloBeam visible={avatarVisible} />
          <Suspense fallback={<AvatarLoadingIndicator visible={avatarVisible} />}>
            <HologramAvatar
              visible={avatarVisible}
              isSpeaking={isSpeaking}
              volumeLevel={volumeLevel}
              getRemoteAudioStream={getRemoteAudioStream}
            />
          </Suspense>
        </SceneErrorBoundary>
      </ImageTracker>
      <ambientLight intensity={1.5} />
      <directionalLight position={[2, 4, 3]} intensity={1.0} />
    </>
  );
}

/* ─── Experience wrapper ─── */
export function Experience() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }}>
      <ZapparCanvas
        style={{ width: '100%', height: '100%' }}
        gl={{ alpha: true, antialias: false, stencil: false, powerPreference: 'high-performance' }}
        dpr={Math.min(window.devicePixelRatio, 2)}
      >
        <ARScene />
      </ZapparCanvas>
    </div>
  );
}

export default Experience;
