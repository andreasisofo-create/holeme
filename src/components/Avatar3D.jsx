import React, { useRef, useEffect } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLipSync } from '../hooks/useLipSync';
import { useVapi } from '../hooks/useVapi';
import * as THREE from 'three';
import { extend } from '@react-three/fiber';

// Shader Ologramma Semplice
const HologramMaterial = {
    uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#00ffff') },
        map: { value: null } // Placeholder per la texture
    },
    vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform sampler2D map;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    void main() {
      // Colore dalla texture (PRIORITÀ MASSIMA)
      vec4 textureColor = texture2D(map, vUv);
      
      // Se la texture è valida, usala al 100%
      if (textureColor.a > 0.1) {
        // Fresnel per bordi luminosi
        vec3 viewDir = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.0);
        
        // Scansione dal basso
        float scanSpeed = 1.5;
        float scanPos = mod(uTime * scanSpeed, 3.0) - 1.5; 
        float scanIntensity = smoothstep(0.2, 0.0, abs(vPosition.y - scanPos));
        
        // COLORE FINALE: Texture naturale + piccolo effetto luce
        vec3 finalColor = textureColor.rgb + (uColor * fresnel * 0.3) + (vec3(1.0) * scanIntensity * 0.5);
        
        gl_FragColor = vec4(finalColor, textureColor.a);
      } else {
        // Fallback se non c'è texture
        gl_FragColor = vec4(uColor, 0.5);
      }
    }
  `
};


// CONFIGURAZIONE NOMI BLENDSHAPES
const MORPH_TARGETS = {
    mouthOpen: 'viseme_aa',
};

// MODELLO DI FALLBACK SICURO (Se il principale fallisce)
// Useremo un URL di un modello pubblico sicurissimo se RPM fallisce ancora.
// Model ID pubblico e stabile:
const MODEL_URL = './demo-avatar.glb';
// const MODEL_URL = './assets/avatars/sileno.glb'; // <--- SCOMMENTA PER USARE IL FILE LOCALE

export function Avatar3D() {
    const group = useRef();
    const { remoteAudioTrack } = useVapi();
    const { update: updateLipSync } = useLipSync(remoteAudioTrack);

    // Gestione errori caricamento
    let gltf;
    try {
        gltf = useGLTF(MODEL_URL, true); // true = useDraco
    } catch (e) {
        console.warn("Fallback model load failed", e);
        return (
            <mesh scale={[0.5, 0.5, 0.5]} position={[0, 0, 0]}>
                <boxGeometry />
                <meshStandardMaterial color="red" />
            </mesh>
        );
    }

    const { nodes, materials, animations } = gltf;
    const { actions } = useAnimations(animations, group);

    useEffect(() => {
        if (actions) {
            const actionName = Object.keys(actions)[0];
            if (actionName && actions[actionName]) {
                actions[actionName].reset().fadeIn(0.5).play();
            }
        }
    }, [actions]);

    useFrame((state) => {
        const lips = updateLipSync();

        if (group.current) {
            group.current.traverse((child) => {
                if (child.isMesh) {
                    // SHADER DISABILITATO - Mostra colori naturali
                    // if (!child.userData.isHologram) {
                    //     const originalMaterial = child.material;
                    //     const originalMap = originalMaterial.map;
                    //     
                    //     if (!originalMap) {
                    //         child.userData.isHologram = true;
                    //         return;
                    //     }
                    //     
                    //     child.material = new THREE.ShaderMaterial({
                    //         uniforms: {
                    //             uTime: { value: 0 },
                    //             uColor: { value: new THREE.Color('#00ffff') },
                    //             map: { value: originalMap }
                    //         },
                    //         vertexShader: HologramMaterial.vertexShader,
                    //         fragmentShader: HologramMaterial.fragmentShader,
                    //         transparent: true,
                    //         side: THREE.DoubleSide,
                    //     });
                    //     child.userData.isHologram = true;
                    // }

                    // Update Uniforms
                    if (child.material.uniforms) {
                        child.material.uniforms.uTime.value = state.clock.elapsedTime;
                    }

                    // Morph Targets logic (rimane uguale)
                    if (child.morphTargetDictionary && child.morphTargetInfluences) {
                        const indexAA = child.morphTargetDictionary[MORPH_TARGETS.mouthOpen];
                        const indexMouth = indexAA !== undefined ? indexAA : child.morphTargetDictionary['mouthOpen'];

                        if (indexMouth !== undefined) {
                            child.morphTargetInfluences[indexMouth] = lips.viseme_aa;
                        }
                    }
                }
            });
        }
    });

    return (
        <group ref={group} dispose={null} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.8, 1.8, 1.8]}>
            <primitive object={nodes.Scene || nodes.scene} />
        </group>
    );
}

useGLTF.preload(MODEL_URL);
