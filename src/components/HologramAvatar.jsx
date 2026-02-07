import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../stores/appStore';

// Vertex Shader - passa coordinate world-space per Fresnel corretto
const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    // Calcolo posizione nel mondo per Fresnel corretto
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

// Fragment Shader - Effetto Ologramma Premium
const fragmentShader = `
  uniform sampler2D videoTexture;
  uniform float time;
  uniform float volumeLevel;
  uniform float isSpeaking;
  
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  
  // Hash function per micro-glitch randomici
  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    // 1. Aberrazione Cromatica (Split RGB) dinamica su volume
    float aberration = 0.002 + (volumeLevel * 0.02);
    
    // Sample texture con offset RGB
    vec4 texColorR = texture2D(videoTexture, vUv + vec2(aberration, 0.0));
    vec4 texColorG = texture2D(videoTexture, vUv);
    vec4 texColorB = texture2D(videoTexture, vUv - vec2(aberration, 0.0));
    
    // Ricostruiamo il colore base
    vec4 videoColor = vec4(texColorR.r, texColorG.g, texColorB.b, texColorG.a);
    
    // 2. Tinta Ologramma (Ciano)
    vec3 holoTint = vec3(0.0, 1.0, 1.0); // Ciano puro
    // Mixiamo il colore originale con la tinta (più intenso se parla)
    vec3 tintedColor = mix(videoColor.rgb, holoTint, 0.4 + (volumeLevel * 0.2));
    
    // 3. Scanlines Dual-Frequency (Effetto interferenza)
    // Onda lenta a 300Hz + Onda veloce a 600Hz in direzione opposta
    float scanline1 = sin(vUv.y * 300.0 + time * 10.0);
    float scanline2 = sin(vUv.y * 600.0 - time * 15.0);
    float combinedScan = (scanline1 + scanline2) * 0.03;
    tintedColor += combinedScan;
    
    // 4. Scan Band (Fascia luminosa che sale)
    float scanBandSpeed = 0.5;
    float scanBandPos = fract(time * scanBandSpeed);
    float bandWidth = 0.1;
    // Disegniamo la fascia se l'UV Y è dentro il range
    float bandIntensity = smoothstep(scanBandPos, scanBandPos + 0.02, vUv.y) * 
                          smoothstep(scanBandPos + bandWidth, scanBandPos + bandWidth - 0.02, vUv.y);
    tintedColor += bandIntensity * holoTint * 0.3;
    
    // 5. Micro-glitch (Linee di disturbo casuali)
    float glitchTrigger = sin(time * 2.0); // Trigger periodico
    // Se il trigger è alto E l'hash della posizione y+tempo è alto -> glitch
    if (glitchTrigger > 0.98 && hash(vUv.y * 50.0 + time) > 0.95) {
        tintedColor += vec3(0.6); // Flash bianco/grigio
    }
    
    // 6. Bordi Sfumati (Vignette rettangolare per nascondere i bordi del plane)
    float edgeX = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
    float edgeY = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
    float edgeAlpha = edgeX * edgeY; // Alpha mask dei bordi

    // 7. Fresnel Corretto (Glow ai bordi in base alla vista camera)
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    // Calcolo dot product tra vista e normale
    float fresnelTerm = dot(viewDir, normalize(vNormal));
    // Invertiamo e eleviamo a potenza per avere glow solo ai bordi estremi
    float fresnel = pow(1.0 - abs(fresnelTerm), 3.0);
    
    vec3 glowColor = holoTint * fresnel * (1.5 + volumeLevel * 3.0); // Glow pulsa
    tintedColor += glowColor;
    
    // 8. Pulsazione Generale (Brightness su volume)
    float pulse = 1.0 + (volumeLevel * 0.4);
    tintedColor *= pulse;
    
    // Calcolo Alpha Finale
    // Alpha del video * bordi sfumati * trasparenza base + fresnel (per farlo brillare anche se trasparente)
    float alpha = videoColor.a * edgeAlpha * (0.85 + fresnel * 0.5);
    
    gl_FragColor = vec4(tintedColor, alpha);
  }
`;

export function HologramAvatar({ videoElement }) {
    const meshRef = useRef();
    const materialRef = useRef();
    const baseRef = useRef();
    const beamRef = useRef();

    // Usiamo useAppStore solo per la visibilità (per il rendering condizionale)
    // Per i valori che cambiano ogni frame (volume, isSpeaking), usiamo getState nel loop
    const { avatarVisible } = useAppStore();

    // Crea video texture
    const videoTexture = useMemo(() => {
        if (!videoElement) return null;
        const texture = new THREE.VideoTexture(videoElement);
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.format = THREE.RGBAFormat;
        return texture;
    }, [videoElement]);

    // Shader material
    const shaderMaterial = useMemo(() => {
        return new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                videoTexture: { value: videoTexture },
                time: { value: 0 },
                volumeLevel: { value: 0 },
                isSpeaking: { value: 0 }
            },
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false, // Importante per alpha blending corretto
            blending: THREE.AdditiveBlending // O NormalBlending, Additive fa più "luce"
        });
    }, [videoTexture]);

    // Correggiamo il blending mode nel materiale (meglio NormalBlending per vedere i neri del video, o Additive per ologramma puro)
    // Usiamo NormalBlending di default, Additive potrebbe bruciare troppo
    useEffect(() => {
        if (shaderMaterial) {
            shaderMaterial.blending = THREE.NormalBlending;
            shaderMaterial.needsUpdate = true;
        }
    }, [shaderMaterial]);

    // Animation Loop (60fps synced)
    useFrame((state) => {
        const time = state.clock.elapsedTime;

        // Leggiamo lo stato direttamente dallo store senza triggerare re-render React
        const { volumeLevel, isSpeaking } = useAppStore.getState();

        // Update Shader Uniforms
        if (materialRef.current) {
            materialRef.current.uniforms.time.value = time;
            // Lerp per smooth transition del volume se necessario, ma qui passiamo raw
            materialRef.current.uniforms.volumeLevel.value = volumeLevel;
            materialRef.current.uniforms.isSpeaking.value = isSpeaking ? 1.0 : 0.0;
        }

        // Floating Animation
        if (meshRef.current && avatarVisible) {
            meshRef.current.position.y = 0.25 + Math.sin(time * 2.0) * 0.02;
        }

        // Reazione Base e Fascio al Volume
        if (baseRef.current && beamRef.current) {
            const scalePulse = 1.0 + (volumeLevel * 0.3);
            const opacityPulse = 0.3 + (volumeLevel * 0.5);

            // La base si allarga leggermente
            baseRef.current.scale.setScalar(scalePulse);
            baseRef.current.material.opacity = opacityPulse;

            // Il fascio diventa più visibile
            beamRef.current.material.opacity = 0.1 + (volumeLevel * 0.2);
        }
    });

    if (!videoTexture) return null;

    return (
        <group visible={avatarVisible}>
            {/* Piano video avatar - Shader Olografico */}
            <mesh ref={meshRef} position={[0, 0.25, 0]}>
                <planeGeometry args={[0.3, 0.4]} />
                <primitive object={shaderMaterial} ref={materialRef} />
            </mesh>

            {/* Base luminosa (Anello a terra) */}
            <mesh ref={baseRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.15, 32]} />
                <meshBasicMaterial
                    color={0x00ffff}
                    transparent
                    opacity={0.3}
                    depthWrite={false}
                />
            </mesh>

            {/* Fascio di luce conico */}
            <mesh ref={beamRef} position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.04, 0.12, 0.3, 16, 1, true]} />
                <meshBasicMaterial
                    color={0x00ffff}
                    transparent
                    opacity={0.1}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </group>
    );
}
