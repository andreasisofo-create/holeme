import * as THREE from 'three';
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { HOLOGRAM_CONFIG } from '../config/constants';

// ========== GLSL Shaders ==========

const vertexShader = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vViewDirection;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPos.xyz;
  vViewDirection = normalize(cameraPosition - worldPos.xyz);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const fragmentShader = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec3 uTintColor;
uniform float uScanlineFrequency;
uniform float uScanlineSpeed;
uniform float uGlowIntensity;
uniform float uBaseOpacity;
uniform sampler2D uMap;
uniform bool uHasMap;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vViewDirection;

// Simple hash noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  // Base color from texture or default
  vec3 baseColor;
  if (uHasMap) {
    baseColor = texture2D(uMap, vUv).rgb;
  } else {
    baseColor = vec3(0.5);
  }

  // Apply holographic tint
  vec3 tinted = mix(baseColor, uTintColor, 0.6);

  // --- Scanlines ---
  float scanline = sin(vWorldPosition.y * uScanlineFrequency + uTime * uScanlineSpeed) * 0.5 + 0.5;
  scanline = smoothstep(0.3, 0.7, scanline);
  float scanlineEffect = mix(0.85, 1.0, scanline);

  // --- Fresnel edge glow ---
  float fresnel = 1.0 - max(dot(vNormal, vViewDirection), 0.0);
  fresnel = pow(fresnel, 2.5);
  vec3 edgeGlow = uTintColor * fresnel * uGlowIntensity * 2.0;

  // --- Flicker ---
  float flicker = 1.0 - noise(vec2(uTime * 8.0, 0.0)) * 0.08;

  // --- Glitch bands (occasional) ---
  float glitchTrigger = step(0.97, noise(vec2(uTime * 2.0, 3.14)));
  float glitchBand = step(0.5, sin(vWorldPosition.y * 300.0 + uTime * 50.0)) * glitchTrigger * 0.15;

  // --- Spatial noise (subtle) ---
  float spatialNoise = noise(vUv * 80.0 + uTime * 3.0) * 0.06;

  // --- Combine ---
  vec3 finalColor = tinted * scanlineEffect * flicker + edgeGlow + glitchBand + spatialNoise;

  // --- Alpha ---
  float alpha = uBaseOpacity;
  alpha *= mix(0.8, 1.0, scanline);  // Scanlines affect opacity slightly
  alpha *= flicker;
  alpha = clamp(alpha + fresnel * 0.3, 0.0, 1.0);  // Brighter at edges

  gl_FragColor = vec4(finalColor, alpha);
}
`;

// ========== Factory Function ==========

export function createHologramMaterial(opts = {}) {
  const {
    map = null,
    tintColor = HOLOGRAM_CONFIG.TINT_COLOR,
    scanlineFrequency = HOLOGRAM_CONFIG.SCANLINE_FREQUENCY,
    scanlineSpeed = HOLOGRAM_CONFIG.SCANLINE_SPEED,
    glowIntensity = HOLOGRAM_CONFIG.GLOW_INTENSITY,
    baseOpacity = HOLOGRAM_CONFIG.BASE_OPACITY,
  } = opts;

  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uTintColor: { value: new THREE.Vector3(tintColor.r, tintColor.g, tintColor.b) },
      uScanlineFrequency: { value: scanlineFrequency },
      uScanlineSpeed: { value: scanlineSpeed },
      uGlowIntensity: { value: glowIntensity },
      uBaseOpacity: { value: baseOpacity },
      uMap: { value: map },
      uHasMap: { value: !!map },
    },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

// ========== React Hook ==========

export function useHologramMaterial(opts = {}) {
  const materialRef = useRef();

  const material = useMemo(() => {
    const mat = createHologramMaterial(opts);
    materialRef.current = mat;
    return mat;
  }, []);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  useEffect(() => {
    return () => {
      if (materialRef.current) {
        materialRef.current.dispose();
      }
    };
  }, []);

  return material;
}

// ========== Utility: Apply to scene graph ==========

export function applyHologramToScene(root, overrides = {}) {
  const materials = [];

  root.traverse((child) => {
    if (child.isMesh) {
      const originalMap = child.material?.map || null;
      const holoMat = createHologramMaterial({
        map: originalMap,
        ...overrides,
      });
      child.material = holoMat;
      materials.push(holoMat);
    }
  });

  return materials; // Return for time uniform updates
}

// ========== R3F Component ==========

export function HologramModel({ url, scale, position, rotation, ...props }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef();
  const materialsRef = useRef([]);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);

    // Deep clone materials to avoid shared state
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
      }
    });

    return clone;
  }, [scene]);

  // Apply hologram on mount
  useEffect(() => {
    materialsRef.current = applyHologramToScene(clonedScene, props);
  }, [clonedScene]);

  // Drive time uniform
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    materialsRef.current.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });
  });

  return (
    <group ref={groupRef} scale={scale} position={position} rotation={rotation}>
      <primitive object={clonedScene} />
    </group>
  );
}
