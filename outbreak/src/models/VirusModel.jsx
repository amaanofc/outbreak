import { useRef, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../state/gameStore.js';

/**
 * Virus GLB Model — terrifying 3D pathogen visualization.
 * Custom emissive material interpolating Red→Blue based on virusIntensity.
 * Rotation + scale pulsing driven by useFrame.
 * Works with Bloom postprocessing for sci-fi glow.
 */
export function VirusModel(props) {
  const { nodes } = useGLTF('/models/models/virus.glb');
  const groupRef = useRef();
  const virusIntensity = useGameStore(s => s.virusIntensity);
  const time = useRef(0);

  // Create custom emissive material
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(0.8, 0.1, 0.1),
      emissive: new THREE.Color(0.6, 0.05, 0.05),
      emissiveIntensity: 2.0,
      roughness: 0.3,
      metalness: 0.7,
    });
  }, []);

  const spikeMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(0.5, 0.08, 0.08),
      emissive: new THREE.Color(0.4, 0.04, 0.04),
      emissiveIntensity: 1.5,
      roughness: 0.4,
      metalness: 0.6,
    });
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    time.current += delta;

    // Rotation — slow menacing spin
    groupRef.current.rotation.y += delta * 0.3;
    groupRef.current.rotation.x = Math.sin(time.current * 0.5) * 0.1;

    // Scale pulse — breathing
    const pulse = 1.0 + Math.sin(time.current * 2.0) * 0.05 * virusIntensity;
    groupRef.current.scale.setScalar(pulse);

    // Color interpolation: Red (dangerous) → Blue (contained)
    // virusIntensity: 1 = full red, 0 = cool blue
    const r = virusIntensity * 0.9;
    const g = (1 - virusIntensity) * 0.15;
    const b = (1 - virusIntensity) * 0.6;

    material.emissive.setRGB(r, g, b);
    material.emissiveIntensity = 1.5 + virusIntensity * 2.0;
    material.color.setRGB(r * 0.8, g * 0.5, b * 0.8);

    spikeMaterial.emissive.setRGB(r * 0.7, g * 0.3, b * 0.5);
    spikeMaterial.emissiveIntensity = 1.0 + virusIntensity * 1.5;
  });

  return (
    <group ref={groupRef} {...props} dispose={null}>
      {/* Main body */}
      <mesh geometry={nodes.Object_4.geometry} material={material} />
      {/* Spikes */}
      <mesh geometry={nodes.Object_5.geometry} material={spikeMaterial} />
      <mesh geometry={nodes.Object_6.geometry} material={spikeMaterial} />
      <mesh geometry={nodes.Object_7.geometry} material={spikeMaterial} />
      <mesh geometry={nodes.Object_8.geometry} material={spikeMaterial} />
      <mesh geometry={nodes.Object_9.geometry} material={spikeMaterial} />
      {/* Point light from virus core */}
      <pointLight
        intensity={virusIntensity * 2}
        distance={5}
        decay={2}
        color={new THREE.Color(
          virusIntensity * 0.9,
          (1 - virusIntensity) * 0.15,
          (1 - virusIntensity) * 0.6
        )}
      />
    </group>
  );
}

useGLTF.preload('/models/models/virus.glb');
