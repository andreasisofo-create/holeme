import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * FFT-based lip sync for Vapi AI WebRTC audio.
 *
 * Connects to the Vapi remote audio stream via WebAudio AnalyserNode,
 * analyzes FORMANT frequency bands to map to ARKit/Oculus viseme morph targets.
 *
 * Formant-based frequency mapping:
 *   F1 region (200–800 Hz)  → jaw opening, vowels A/O (jawOpen, viseme_aa)
 *   F1-F2 overlap (300–1000 Hz) → mouth rounding O/U (mouthFunnel, viseme_O)
 *   F2 region (1500–3000 Hz) → smile/spread E/I (mouthSmile, viseme_E/I)
 *   Sharp peaks (250–4000 Hz) → consonants PP, FF, TH
 *
 * Fallback chain:
 *   1. ARKit/Oculus morph targets (best quality)
 *   2. Single jawOpen/mouthOpen morph target (decent)
 *   3. Jaw bone rotation (last resort)
 *   4. Volume-only fallback if no audio stream available
 */

// ── Viseme groups mapped to formant frequency bands ──
const VISEME_MAPS = {
  // Mouth rounding O/U — F1-F2 overlap region
  mouthOpen: [
    'viseme_o', 'viseme_u', 'mouthfunnel', 'mouth_funnel',
    'mouthpucker', 'mouth_pucker'
  ],
  // Jaw opening A/O — low F1 formant region
  jawOpen: [
    'viseme_aa', 'jawopen', 'jaw_open', 'mouthopen', 'mouth_open',
    'viseme_a'
  ],
  // Smile/spread E/I — high F2 formant region
  mouthSmile: [
    'viseme_e', 'viseme_i', 'viseme_ee', 'mouthsmileleft', 'mouthsmileright',
    'mouth_smile_left', 'mouth_smile_right'
  ],
  // Consonants — detected by sharp spectral peaks
  consonants: [
    'viseme_pp', 'viseme_ff', 'viseme_th', 'viseme_dd', 'viseme_kk',
    'viseme_ss', 'viseme_nn', 'mouthclose', 'mouth_close'
  ]
};

const JAW_ALIASES = ['jaw', 'jawbone', 'chin'];

// ── Helpers ──

function findBone(root, aliases) {
  let found = null;
  root.traverse((child) => {
    if (found) return;
    if (child.isBone) {
      const name = child.name.toLowerCase();
      for (const alias of aliases) {
        if (name.includes(alias)) {
          found = child;
          return;
        }
      }
    }
  });
  return found;
}

/**
 * Find morph targets matching aliases with exact matching to avoid false positives.
 * Returns array of { mesh, index, name }, deduplicated by (mesh.uuid, index).
 */
function findMorphTargets(root, aliases) {
  const results = [];
  const seen = new Set();
  root.traverse((child) => {
    if (!child.isMesh || !child.morphTargetDictionary) return;
    const dict = child.morphTargetDictionary;
    for (const [key, index] of Object.entries(dict)) {
      const lower = key.toLowerCase();
      const uid = `${child.uuid}:${index}`;
      if (seen.has(uid)) continue;
      for (const alias of aliases) {
        // Exact match only (no partial includes)
        if (lower === alias) {
          results.push({ mesh: child, index, name: key });
          seen.add(uid);
          break;
        }
      }
    }
  });
  return results;
}

/**
 * Compute average energy in a frequency band from FFT data.
 */
function bandEnergy(freqData, sampleRate, fftSize, lowHz, highHz) {
  const binSize = sampleRate / fftSize;
  const lowBin = Math.max(0, Math.floor(lowHz / binSize));
  const highBin = Math.min(freqData.length - 1, Math.ceil(highHz / binSize));
  if (lowBin >= highBin) return 0;

  let sum = 0;
  for (let i = lowBin; i <= highBin; i++) {
    sum += freqData[i];
  }
  return sum / ((highBin - lowBin + 1) * 255);
}

/**
 * Detect sharp spectral peaks (consonants) via peak-to-average ratio.
 */
function detectConsonant(freqData, sampleRate, fftSize) {
  const binSize = sampleRate / fftSize;
  const lowBin = Math.floor(250 / binSize);
  const highBin = Math.min(freqData.length - 1, Math.ceil(4000 / binSize));
  if (lowBin >= highBin) return 0;

  let max = 0;
  let sum = 0;
  for (let i = lowBin; i <= highBin; i++) {
    sum += freqData[i];
    if (freqData[i] > max) max = freqData[i];
  }
  const avg = sum / (highBin - lowBin + 1);
  if (avg < 10) return 0;

  const ratio = max / avg;
  return Math.min(1, Math.max(0, (ratio - 2) / 3));
}

/**
 * Real-time lip sync hook using WebAudio FFT analysis of Vapi remote stream.
 *
 * @param {THREE.Object3D} scene - Cloned GLB scene
 * @param {function} getRemoteAudioStream - Returns Vapi's MediaStream or null
 * @param {number} volumeLevel - Fallback volume from store (0..1)
 * @param {boolean} isSpeaking - Whether assistant is currently speaking
 */
export function useVapiLipSync(scene, getRemoteAudioStream, volumeLevel, isSpeaking) {
  // Audio analysis refs
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const freqDataRef = useRef(null);
  const sampleRateRef = useRef(44100);
  const connectedRef = useRef(false);

  // Morph target refs
  const morphGroupsRef = useRef({
    mouthOpen: [], jawOpen: [], mouthSmile: [], consonants: []
  });
  const jawBoneRef = useRef(null);
  const jawInitRotRef = useRef(null);

  // Smooth values + frame counting
  const currentValuesRef = useRef({
    mouthOpen: 0, jawOpen: 0, mouthSmile: 0, consonants: 0
  });
  // Cached targets for frame-skip (keep last computed targets between FFT frames)
  const lastTargetsRef = useRef({
    mouthOpen: 0, jawOpen: 0, mouthSmile: 0, consonants: 0
  });
  const hasVisemesRef = useRef(false);
  const loggedRef = useRef(false);
  const frameCountRef = useRef(0);

  // ── Discover morph targets and bones ──
  useEffect(() => {
    if (!scene) return;

    const groups = {
      mouthOpen: [], jawOpen: [], mouthSmile: [], consonants: []
    };

    let totalFound = 0;
    for (const [groupName, aliases] of Object.entries(VISEME_MAPS)) {
      const found = findMorphTargets(scene, aliases);
      groups[groupName] = found;
      totalFound += found.length;
      if (true && found.length > 0) {
        console.log(`[LipSync] Viseme group "${groupName}":`, found.map(m => m.name));
      }
    }
    morphGroupsRef.current = groups;
    hasVisemesRef.current = totalFound > 0;

    if (totalFound === 0) {
      console.warn('[LipSync] No viseme morph targets found — checking for jaw bone fallback');
    }

    const jaw = findBone(scene, JAW_ALIASES);
    if (jaw) {
      jawBoneRef.current = jaw;
      jawInitRotRef.current = jaw.rotation.clone();
      if (true) {
        console.log(`[LipSync] Jaw bone found: "${jaw.name}"`);
      }
    }

    if (totalFound === 0 && !jaw) {
      console.warn('[LipSync] No morph targets AND no jaw bone — lip sync limited to scale pulse');
    }

    if (true) {
      scene.traverse((child) => {
        if (child.isMesh && child.morphTargetDictionary) {
          const keys = Object.keys(child.morphTargetDictionary);
          if (keys.length > 0) {
            console.log(`[LipSync] Mesh "${child.name}" morph targets:`, keys);
          }
        }
      });
    }
  }, [scene]);

  // ── Connect/disconnect Vapi remote audio stream with retry ──
  useEffect(() => {
    if (!isSpeaking) {
      // Cleanup
      if (audioCtxRef.current?.state !== 'closed') {
        audioCtxRef.current?.close().catch(() => {});
      }
      audioCtxRef.current = null;
      analyserRef.current = null;
      freqDataRef.current = null;
      connectedRef.current = false;
      return;
    }

    if (connectedRef.current) return;

    let cancelled = false;
    let attempts = 0;
    const MAX_ATTEMPTS = 20;
    const RETRY_MS = 250;

    function tryConnect() {
      if (cancelled || connectedRef.current) return;
      attempts++;

      const stream = getRemoteAudioStream?.();
      if (!stream || !stream.active || stream.getAudioTracks().length === 0) {
        if (attempts < MAX_ATTEMPTS) {
          setTimeout(tryConnect, RETRY_MS);
        } else {
          console.warn('[LipSync] Could not obtain audio stream after retries — using volume fallback');
        }
        return;
      }

      let ctx;
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();

        // iOS: AudioContext starts suspended, must resume
        if (ctx.state === 'suspended') {
          ctx.resume().catch((err) => {
            console.warn('[LipSync] AudioContext resume failed:', err);
          });
        }

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024; // 512 bins — good balance for mobile
        analyser.smoothingTimeConstant = 0.3; // less smoothing, lerp handles it
        source.connect(analyser);

        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        sampleRateRef.current = ctx.sampleRate;
        freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);
        connectedRef.current = true;

        if (true) {
          console.log(`[LipSync] Connected on attempt ${attempts} (sampleRate: ${ctx.sampleRate})`);
        }
      } catch (err) {
        console.error('[LipSync] Audio connect failed:', err);
        ctx?.close().catch(() => {});
      }
    }

    tryConnect();

    return () => {
      cancelled = true;
      if (audioCtxRef.current?.state !== 'closed') {
        audioCtxRef.current?.close().catch(() => {});
      }
      audioCtxRef.current = null;
      analyserRef.current = null;
      freqDataRef.current = null;
      connectedRef.current = false;
    };
  }, [isSpeaking, getRemoteAudioStream]);

  // ── Per-frame animation (FFT every 2nd frame for mobile perf) ──
  useFrame((state, delta) => {
    frameCountRef.current++;
    const groups = morphGroupsRef.current;
    const current = currentValuesRef.current;
    const lastTargets = lastTargetsRef.current;
    const analyser = analyserRef.current;
    const freqData = freqDataRef.current;

    // Only run FFT analysis every other frame (lip perception is ~15-20 Hz)
    const shouldAnalyze = frameCountRef.current % 2 === 0;

    if (isSpeaking && analyser && freqData && shouldAnalyze) {
      // ── FFT-based viseme detection using FORMANT frequencies ──
      analyser.getByteFrequencyData(freqData);
      const sr = sampleRateRef.current;
      const fftSize = analyser.fftSize;

      // F1 region (200-800 Hz) → jaw opening A/O
      lastTargets.jawOpen = Math.min(1, Math.max(0,
        bandEnergy(freqData, sr, fftSize, 200, 800) * 2.0
      ));

      // F1-F2 overlap (300-1000 Hz) → mouth rounding O/U
      lastTargets.mouthOpen = Math.min(1, Math.max(0,
        bandEnergy(freqData, sr, fftSize, 300, 1000) * 1.8
      ));

      // F2 region (1500-3000 Hz) → smile/spread E/I
      lastTargets.mouthSmile = Math.min(1, Math.max(0,
        bandEnergy(freqData, sr, fftSize, 1500, 3000) * 1.5
      ));

      // Consonant detection (250-4000 Hz)
      lastTargets.consonants = detectConsonant(freqData, sr, fftSize);

      if (!loggedRef.current) {
        if (true) {
          console.log('[LipSync] FFT active — formant-based analysis');
        }
        loggedRef.current = true;
      }
    } else if (isSpeaking && !analyser && shouldAnalyze) {
      // ── Volume-only fallback ──
      const vol = Math.min(volumeLevel * 1.5, 1.0);
      lastTargets.jawOpen = vol;
      lastTargets.mouthOpen = vol * 0.5;
      lastTargets.mouthSmile = 0;
      lastTargets.consonants = 0;

      if (!loggedRef.current) {
        if (true) {
          console.log('[LipSync] Volume-only fallback mode');
        }
        loggedRef.current = true;
      }
    } else if (!isSpeaking) {
      lastTargets.mouthOpen = 0;
      lastTargets.jawOpen = 0;
      lastTargets.mouthSmile = 0;
      lastTargets.consonants = 0;
      loggedRef.current = false;
    }

    // Delta-time-based lerp — consistent across 30/60 fps
    const lerpFactor = 1.0 - Math.pow(0.001, delta);
    current.mouthOpen += (lastTargets.mouthOpen - current.mouthOpen) * lerpFactor;
    current.jawOpen += (lastTargets.jawOpen - current.jawOpen) * lerpFactor;
    current.mouthSmile += (lastTargets.mouthSmile - current.mouthSmile) * lerpFactor;
    current.consonants += (lastTargets.consonants - current.consonants) * lerpFactor;

    // ── Apply to morph targets ──
    if (hasVisemesRef.current) {
      for (const mt of groups.mouthOpen) {
        mt.mesh.morphTargetInfluences[mt.index] = current.mouthOpen;
      }
      for (const mt of groups.jawOpen) {
        mt.mesh.morphTargetInfluences[mt.index] = current.jawOpen;
      }
      for (const mt of groups.mouthSmile) {
        mt.mesh.morphTargetInfluences[mt.index] = current.mouthSmile;
      }
      for (const mt of groups.consonants) {
        mt.mesh.morphTargetInfluences[mt.index] = current.consonants * 0.6;
      }
      return;
    }

    // ── Jaw bone fallback ──
    if (jawBoneRef.current && jawInitRotRef.current) {
      const combined = Math.max(current.jawOpen, current.mouthOpen);
      jawBoneRef.current.rotation.x = jawInitRotRef.current.x + combined * 0.3;
    }
  });
}
