import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Componente che crea un raggio di luce verticale dal basso verso l'alto
 * come effetto ologramma (simile alla foto 2 dell'utente)
 */
export function VerticalLightBeam({ position = [0, 0, 0], color = '#00ffff' }) {
    const beamRef = useRef();
    const particlesRef = useRef();

    useFrame((state) => {
        if (beamRef.current) {
            // Animazione opacità del raggio
            beamRef.current.material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
        }

        if (particlesRef.current) {
            // Rotazione lenta delle particelle
            particlesRef.current.rotation.y = state.clock.elapsedTime * 0.2;
        }
    });

    // Geometria del cono di luce (dal basso verso l'alto)
    const beamGeometry = new THREE.CylinderGeometry(0.05, 0.8, 3, 32, 1, true);

    return (
        <group position={position}>
            {/* Raggio principale */}
            <mesh ref={beamRef} geometry={beamGeometry} position={[0, 1.5, 0]}>
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.3}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            {/* Punto luminoso alla base */}
            <pointLight
                position={[0, 0, 0]}
                color={color}
                intensity={2}
                distance={3}
            />

            {/* Glow alla base */}
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.8, 32]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.4}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </group>
    );
}
