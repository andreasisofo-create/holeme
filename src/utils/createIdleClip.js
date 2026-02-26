import * as THREE from 'three';

const DEG2RAD = Math.PI / 180;

/**
 * Create a programmatic idle animation clip for an RPM avatar.
 *
 * Uses AnimationMixer PropertyBinding which finds bones by NAME in the scene tree.
 * This avoids the broken skeleton.bones[] references that SkeletonUtils.clone() can produce.
 *
 * Tracks:
 *  - Spine2.scale      → breathing (y oscillation, 4.5s cycle)
 *  - Hips.quaternion    → body sway (z-axis ±3°, 9s cycle)
 *  - Head.quaternion    → micro head movements (x/y ±4°, 6s/9s cycles)
 *  - Neck.quaternion    → subtle neck follow (x/y ±2°, 9s/6s cycles)
 *
 * All periods divide evenly into 18s for seamless looping.
 *
 * @param {number} duration - Clip duration in seconds (default 18)
 * @returns {THREE.AnimationClip}
 */
export function createIdleClip(duration = 18) {
  const SAMPLES_PER_SEC = 4;
  const numSamples = duration * SAMPLES_PER_SEC + 1;

  const times = [];
  for (let i = 0; i < numSamples; i++) {
    times.push(i / SAMPLES_PER_SEC);
  }

  // Reusable quaternions
  const q = new THREE.Quaternion();
  const qx = new THREE.Quaternion();
  const qy = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);
  const axisZ = new THREE.Vector3(0, 0, 1);

  // --- Breathing: Spine2.scale (y: 1.0 → 1.03 → 1.0) ---
  const breathValues = [];
  const BREATH_PERIOD = 4.5;
  const BREATH_AMP = 0.03;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.sin((2 * Math.PI * times[i]) / BREATH_PERIOD) * BREATH_AMP;
    breathValues.push(1, 1 + s, 1);
  }
  const breathTrack = new THREE.VectorKeyframeTrack(
    'Spine2.scale',
    times,
    breathValues
  );

  // --- Body Sway: Hips.quaternion (z-axis ±3°) ---
  const swayValues = [];
  const SWAY_PERIOD = 9;
  const SWAY_AMP = 3 * DEG2RAD;
  for (let i = 0; i < numSamples; i++) {
    const angle = Math.sin((2 * Math.PI * times[i]) / SWAY_PERIOD) * SWAY_AMP;
    q.setFromAxisAngle(axisZ, angle);
    swayValues.push(q.x, q.y, q.z, q.w);
  }
  const swayTrack = new THREE.QuaternionKeyframeTrack(
    'Hips.quaternion',
    times,
    swayValues
  );

  // --- Head Movement: Head.quaternion (x ±4° @ 6s, y ±4° @ 9s) ---
  const headValues = [];
  const HEAD_X_PERIOD = 6;
  const HEAD_Y_PERIOD = 9;
  const HEAD_AMP = 4 * DEG2RAD;
  for (let i = 0; i < numSamples; i++) {
    const t = times[i];
    const ax = Math.sin((2 * Math.PI * t) / HEAD_X_PERIOD) * HEAD_AMP;
    const ay = Math.sin((2 * Math.PI * t) / HEAD_Y_PERIOD + 1.0) * HEAD_AMP;
    qx.setFromAxisAngle(axisX, ax);
    qy.setFromAxisAngle(axisY, ay);
    q.copy(qx).multiply(qy);
    headValues.push(q.x, q.y, q.z, q.w);
  }
  const headTrack = new THREE.QuaternionKeyframeTrack(
    'Head.quaternion',
    times,
    headValues
  );

  // --- Neck Follow: Neck.quaternion (x ±2° @ 9s, y ±2° @ 6s) ---
  const neckValues = [];
  const NECK_X_PERIOD = 9;
  const NECK_Y_PERIOD = 6;
  const NECK_AMP = 2 * DEG2RAD;
  for (let i = 0; i < numSamples; i++) {
    const t = times[i];
    const ax = Math.sin((2 * Math.PI * t) / NECK_X_PERIOD + 0.5) * NECK_AMP;
    const ay = Math.sin((2 * Math.PI * t) / NECK_Y_PERIOD + 1.5) * NECK_AMP;
    qx.setFromAxisAngle(axisX, ax);
    qy.setFromAxisAngle(axisY, ay);
    q.copy(qx).multiply(qy);
    neckValues.push(q.x, q.y, q.z, q.w);
  }
  const neckTrack = new THREE.QuaternionKeyframeTrack(
    'Neck.quaternion',
    times,
    neckValues
  );

  return new THREE.AnimationClip(
    'idle',
    duration,
    [breathTrack, swayTrack, headTrack, neckTrack]
  );
}
