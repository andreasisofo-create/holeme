import React, { useRef, useEffect } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLipSync } from '../hooks/useLipSync';
import { useVapi } from '../hooks/useVapi';
import { useAppStore } from '../stores/appStore';
import * as THREE from 'three';

// MODEL CONFIG
const MODEL_URL = './demo-avatar.glb'; // Fallback sicuro
// const MODEL_URL = './assets/avatars/sileno.glb'; // Usa questo se disponibile
const MORPH_TARGETS = {
    mouthOpen: 'viseme_aa',
};

export function Avatar3D() {
    const group = useRef();
    const { remoteAudioTrack } = useVapi();
    const { update: updateLipSync } = useLipSync(remoteAudioTrack);

    // Gestione errori caricamento
    let gltf;
    try {
        gltf = useGLTF(MODEL_URL, true);
    } catch (e) {
        console.warn("Fallback model load failed", e);
        return null; // O fallback mesh
    }

    const { nodes, animations } = gltf;
    const { actions } = useAnimations(animations, group);

    // Gestione Animazione Idle
    useEffect(() => {
        if (actions) {
            // Cerca un'animazione di default (spesso 'Idle' o la prima disponibile)
            const actionName = Object.keys(actions)[0];
            if (actionName && actions[actionName]) {
                actions[actionName].reset().fadeIn(0.5).play();
            }
        }
    }, [actions]);

    // Setup Shader Olografico (Eseguito una volta all'avvio)
    useEffect(() => {
        if (!group.current) return;

        group.current.traverse((child) => {
            if (child.isMesh && child.material) {
                // Clona il materiale per non intaccare altri oggetti che usano lo stesso
                child.material = child.material.clone();

                // Opzioni Materiale Base
                child.material.transparent = true;
                child.material.opacity = 0.9;
                child.material.side = THREE.DoubleSide; // Vedere interno
                child.material.blending = THREE.AdditiveBlending; // Look olografico
                child.material.depthWrite = false; // Fix per trasparenze sovrapposte

                // Init UserData per gli uniforms
                child.userData.shaderUniforms = {
                    uTime: { value: 0 },
                    uVolume: { value: 0 },
                    uHoloTuple: { value: new THREE.Vector3(0, 1, 1) } // Colore Ciano
                };

                // INIEZIONE SHADER (Preserva Skinning/Morphing)
                child.material.onBeforeCompile = (shader) => {
                    // Collega gli uniforms locali agli uniforms dello shader
                    shader.uniforms.uTime = child.userData.shaderUniforms.uTime;
                    shader.uniforms.uVolume = child.userData.shaderUniforms.uVolume;
                    shader.uniforms.uHoloColor = child.userData.shaderUniforms.uHoloTuple; // rimosso uColor collision

                    // Vertex Shader Injection: Passiamo world position e normali per effetti
                    shader.vertexShader = `
                        varying vec3 vWorldPosition;
                        varying vec3 vViewNormal;
                        ${shader.vertexShader}
                    `.replace(
                        '#include <worldpos_vertex>',
                        `
                        #include <worldpos_vertex>
                        vWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
                        vViewNormal = normalize(normalMatrix * objectNormal);
                        `
                    );

                    // Fragment Shader Injection
                    shader.fragmentShader = `
                        uniform float uTime;
                        uniform float uVolume;
                        varying vec3 vWorldPosition;
                        varying vec3 vViewNormal;
                        
                        // Hash function per glitch
                        float hash(float n) { return fract(sin(n) * 43758.5453123); }
                        
                        ${shader.fragmentShader}
                    `.replace(
                        '#include <dithering_fragment>',
                        `
                        #include <dithering_fragment>
                        
                        // --- HOLOGRAM EFFECT START ---
                        
                        // 1. Colore Texture Originale (campionato dal codice standard Three.js prima di questo blocco)
                        // gl_FragColor contiene già il colore lighting standard. Lo usiamo come base.
                        vec4 baseColor = gl_FragColor;
                        
                        // Convertiamo in scala di grigi per colorarlo uniformemente
                        float gray = dot(baseColor.rgb, vec3(0.299, 0.587, 0.114));
                        
                        // Colore target (Ciano)
                        vec3 holoTint = vec3(0.0, 1.0, 1.0);
                        
                        // Mix basato sul volume
                        vec3 finalColor = mix(vec3(gray * 0.5), holoTint, 0.6 + uVolume * 0.4);
                        
                        // 2. Scanlines (Dual Frequency) - Usiamo World Y per coerenza su tutto il corpo
                        float scanline1 = sin(vWorldPosition.y * 50.0 - uTime * 5.0);
                        float scanline2 = sin(vWorldPosition.y * 30.0 + uTime * 2.0);
                        float scanMix = (scanline1 + scanline2) * 0.5;
                        
                        // Scurisce le righe scure
                        if(scanMix < 0.0) finalColor *= 0.7;
                        else finalColor *= 1.2;
                        
                        // 3. Scan Band (Fascia luminosa che sale)
                        float scanBandPos = mod(uTime * 0.8, 4.0) - 1.0; // Ciclo su 4 metri circa (copre l'avatar)
                        float dist = abs(vWorldPosition.y - scanBandPos);
                        float bandIntensity = smoothstep(0.15, 0.0, dist);
                        finalColor += holoTint * bandIntensity * 0.8;
                        
                        // 4. Fresnel Glow (Bordi luminosi)
                        // vViewNormal è in view space, camera è a (0,0,0) in view space
                        vec3 viewDir = vec3(0.0, 0.0, 1.0); 
                        float fresnel = pow(1.0 - abs(dot(vViewNormal, viewDir)), 2.5);
                        finalColor += holoTint * fresnel * (1.0 + uVolume * 2.0); // Glow pulsa col volume
                        
                        // 5. Glitch Orizzontale (Interferenza)
                        float glitchTrig = sin(uTime * 1.5);
                        if(glitchTrig > 0.95 && hash(vWorldPosition.y * 20.0 + uTime) > 0.8) {
                            finalColor += vec3(0.4); // Flash bianco
                            // Shift alpha
                        }
                        
                        // Applicazione finale
                        // Alpha: Texture alpha * (base opacity + fresnel)
                        float finalAlpha = baseColor.a * (0.6 + fresnel * 0.8);
                        
                        gl_FragColor = vec4(finalColor, finalAlpha);
                        
                        // --- HOLOGRAM EFFECT END ---
                        `
                    );
                };
            }
        });
    }, [gltf]); // Esegui quando il modello è caricato

    useFrame((state) => {
        // Lip Sync & Volume
        const lips = updateLipSync();
        // Leggiamo stato globale (senza re-render hook)
        const { volumeLevel } = useAppStore.getState();
        const time = state.clock.elapsedTime;

        // ANIMAZIONI VISO
        if (group.current) {
            group.current.traverse((child) => {
                if (child.isMesh) {
                    // 1. Update Uniforms Shader
                    if (child.userData.shaderUniforms) {
                        child.userData.shaderUniforms.uTime.value = time;
                        child.userData.shaderUniforms.uVolume.value = volumeLevel;
                    }

                    // 2. Morph Targets (Bocca)
                    if (child.morphTargetDictionary && child.morphTargetInfluences) {
                        const indexAA = child.morphTargetDictionary[MORPH_TARGETS.mouthOpen];
                        const indexMouth = indexAA !== undefined ? indexAA : child.morphTargetDictionary['mouthOpen'];

                        if (indexMouth !== undefined) {
                            child.morphTargetInfluences[indexMouth] = lips.viseme_aa;
                        }
                    }
                }
            });

            // Floating leggero dell'intero avatar
            group.current.position.y = Math.sin(time * 1.5) * 0.02;
        }
    });

    return (
        <group ref={group} dispose={null} position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.8, 1.8, 1.8]}>
            {/* position Y aggiustata per coincidere col pavimento se necessario */}
            <primitive object={nodes.Scene || nodes.scene} />
        </group>
    );
}

useGLTF.preload(MODEL_URL);
