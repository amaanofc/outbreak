/**
 * OUTBREAK v3 — GameScene.jsx
 * ══════════════════════════════
 * Cinematic 3D war room composed from GLB assets.
 * 3D Canvas background + CSS-positioned monitor overlays.
 * Bloom postprocessing on the virus only.
 *
 * User's integration fixes applied:
 * 1. GLB scale/position normalized per-model (different creators = different units)
 * 2. NO SSAO — baked shadows + point lights only. Bloom for virus only.
 * 3. WebSocket race condition handled by BootSequence gate (not here)
 */
import React, { Suspense, useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

import { Model as Room } from '../models/Empty_room_with_tree.jsx';
import { Model as Desk } from '../models/Office_desk.jsx';
import { Model as RetroComputer } from '../models/Retro_computer_setup_free.jsx';
import { Model as VirusModel } from '../models/Virus.jsx';
import { Model as Book } from '../models/Book.jsx';
import { Model as Phone } from '../models/Office_phone.jsx';
import { Model as Stationery } from '../models/Stationary.jsx';

import { useGameStore } from '../state/gameStore.js';
import { useStoryStore } from '../state/storyStore.js';
import NovaTerminal from '../components/ui/NovaTerminal.jsx';
import DataCarousel from '../components/ui/DataCarousel.jsx';

/* ─── FPS Smooth Mouse Pan Camera ────────────────────── */
function CameraController() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const target = useRef(new THREE.Vector3(0, 3.4, -1.5));

  // Memory leak fix: use useEffect for side effects and cleanup, not useMemo
  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Allocation optimization
  const dummyTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    // Central, slightly elevated seated position
    camera.position.set(0, 1.4, 1.2);

    // Bounded panning coordinates expanded for wide multi-monitor/prop sweeps
    const targetX = mouse.current.x * 2.0; 
    const targetY = 1.0 + (-mouse.current.y * 1.0);
    const targetZ = -1.9; // Focus plane at the monitors

    dummyTarget.set(targetX, targetY, targetZ);
    target.current.lerp(dummyTarget, 0.1);
    camera.lookAt(target.current);
  });

  return null;
}

/* ─── Scene Lighting (no SSAO — only point lights + ambient) ── */
function RoomLighting() {
  return (
    <>
      {/* Boosted ambient light to reveal desk textures */}
      <ambientLight intensity={1.0} color="#050a14" />
      {/* Omni-directional Desk Light guaranteed to hit the surface, preventing targeting misses */}
      <pointLight
        position={[0, 3, -1.0]}
        intensity={6.0}
        color="#ffedd6" 
        distance={20}
        decay={2}
        castShadow
      />
      {/* Main Desk Light — Warm incandescent spot illuminating the keyboard/props */}
      <spotLight
        position={[0, 5, -1.8]}
        target-position={[0, 0, -1.8]}
        angle={1.2}
        penumbra={0.4}
        intensity={28}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Omnidirectional Fill — ensures desk textures aren't pitch black */}
      <pointLight 
        position={[0, 4, -1.5]} 
        intensity={18.0} 
        color="#ffe8cc"
        distance={10}
      />

      {/* Cinematic Thriller Ambience — Deep Blue/Cyan backglow */}
      <pointLight 
        position={[0, 4, 3.0]} 
        intensity={8.0} 
        color="#0066ff"
        distance={15}
        decay={1.5}
      />
      {/* Red virus accent */}
      <pointLight position={[-3, 2, 0]} intensity={1.5} color="#aa2222" distance={6} decay={2} />
    </>
  );
}

/* ─── Desk UI Wrappers ──────────────────────────────── */
function LeftMonitorUI() {
  return (
    <div style={{
      width: 1400, height: 950, 
      display: 'flex',
      background: 'rgba(5, 7, 12, 0.98)', 
      borderRadius: 4, border: '2px solid rgba(40, 180, 100, 0.4)',
      boxShadow: '0 0 40px rgba(40, 180, 100, 0.15), inset 0 0 50px rgba(0,0,0,0.8)', 
      pointerEvents: 'auto',
      overflow: 'hidden'
    }}>
      <NovaTerminal />
    </div>
  );
}

function RightMonitorUI() {
  return (
    <div style={{
      width: 1000, height: 950, 
      display: 'flex',
      background: 'rgba(5, 7, 12, 0.98)', 
      borderRadius: 4, border: '2px solid rgba(74, 159, 255, 0.4)',
      boxShadow: '0 0 40px rgba(74, 159, 255, 0.15), inset 0 0 50px rgba(0,0,0,0.8)', 
      pointerEvents: 'auto',
      overflow: 'hidden'
    }}>
      <DataCarousel />
    </div>
  );
}

/* ─── 3D Scene Content ──────────────────────────────── */
function SceneContent() {
  const isPhoneRinging = useStoryStore(s => s.isPhoneRinging);
  const answerPhone = useStoryStore(s => s.answerPhone);
  const toggleBook = useStoryStore(s => s.toggleBook);

  // Simple ringing pulse animation reference
  const phoneLightRef = useRef(null);
  useFrame((state) => {
    if (isPhoneRinging && phoneLightRef.current) {
      phoneLightRef.current.intensity = 2.0 + Math.sin(state.clock.elapsedTime * 15) * 1.5;
    } else if (phoneLightRef.current) {
      phoneLightRef.current.intensity = 0;
    }
  });

  return (
    <>
      <CameraController />
      <RoomLighting />

      {/* Room — ambient environment */}
      <Room position={[0, 0, 0]} />

      {/* The Physical Desk Environment */}
      <group position={[0, 0, -1.8]} rotation={[0, Math.PI, 0]}>
        <Desk 
          scale={[0.035, 0.035, 0.035]} 
          leftUI={
            <Html transform position={[0, 36.5, -4.5]} rotation={[-0.20, Math.PI, 0]} scale={1.85}>
              <div style={{ width: 1400, height: 787, overflow: 'hidden', borderRadius: 10 }}>
                <LeftMonitorUI />
              </div>
            </Html>
          }
          rightUI={
            <Html transform position={[0, 36.5, -4.5]} rotation={[-0.20, Math.PI, 0]} scale={1.85}>
              <div style={{ width: 1400, height: 787, overflow: 'hidden', borderRadius: 10 }}>
                <RightMonitorUI />
              </div>
            </Html>
          }
        />
      </group>

      {/* Props — placed strictly per Master Architecture Rules */}
      <Book
        scale={[2.0, 2.0, 2.0]}
        position={[-1.2, 0.05, -1.2]} // Left of keyboard, firmly on desk
        rotation={[0, 0.5, 0]}
        onClick={toggleBook}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'auto'}
      />
      
      <group position={[1.4, 0.05, -1.0]}> {/* Angled properly and spaced out */}
        <Phone
          scale={[0.035, 0.035, 0.035]} // MASSIVE scale
          rotation={[0, 0.5, 0]}
          onClick={() => { if (isPhoneRinging) answerPhone(); }}
          onPointerOver={() => { if (isPhoneRinging) document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => document.body.style.cursor = 'auto'}
        />
        {/* Ringing indicator light */}
        <pointLight ref={phoneLightRef} position={[0, 0.1, 0]} color="#ff2222" distance={2} intensity={0} />
      </group>

      {/* Virus Model — placed precisely on right side of desk */}
      <VirusModel
        scale={[0.0012, 0.0012, 0.0012]}
        position={[2.0, 0.2, -1.2]}
      />

      {/* Fog for atmosphere */}
      <fog attach="fog" args={['#030308', 3, 15]} />
    </>
  );
}

/* ─── HUD Overlay ────────────────────────────────────── */
function HudOverlay() {
  const elapsedTicks = useGameStore(s => s.elapsedTicks);
  const portfolio = useGameStore(s => s.portfolio);
  const marketData = useGameStore(s => s.marketData);

  const baseMinutes = 9 * 60 + 30;
  const totalMinutes = baseMinutes + Math.floor(elapsedTicks * 0.5);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const s = (elapsedTicks % 2) * 30;
  const timestamp = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  const tickerItems = marketData?.publishedNews?.slice(-8) || [];
  const tickerText = tickerItems.map(n => `⚡ ${n.headline}`).join('  |  ');

  return (
    <>
      <div className="game-header">
        <div className="game-header-title">OUTBREAK</div>
        <div className="game-header-info">
          MERIDIAN CAPITAL &nbsp;·&nbsp; SCENARIO 01: THE CASCADE &nbsp;·&nbsp; {timestamp}
        </div>
        <div className="game-header-status">
          ● {portfolio.health < 20 ? 'TERMINAL' : portfolio.health < 40 ? 'CRITICAL' : 'ACTIVE'}
        </div>
      </div>

      <div className="news-ticker">
        <div className="ticker-badge">LIVE</div>
        <div className="ticker-content">
          <div className="ticker-scroll">
            {tickerText || '  Monitoring market feeds...  |  Waiting for data...'}
            &nbsp;&nbsp;&nbsp;
            {tickerText || '  Monitoring market feeds...  |  Waiting for data...'}
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Loading Fallback ───────────────────────────────── */
function LoadingFallback() {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#030308', color: '#4a9fff',
      fontFamily: 'var(--font-mono)', fontSize: 14,
    }}>
      <div>
        <div style={{ marginBottom: 10 }}>Loading 3D assets...</div>
        <div style={{ width: 200, height: 2, background: '#111' }}>
          <div style={{
            width: '60%', height: '100%', background: '#4a9fff',
            animation: 'pulse-red 1.5s ease infinite',
          }} />
        </div>
      </div>
    </div>
  );
}

/* ─── Main GameScene Export ───────────────────────────── */
export default function GameScene() {
  return (
    <div className="game-container">
      {/* Ambient Room Camera and Scene Composition */}
      <Canvas
        camera={{ position: [0, 1.4, 1.5], fov: 60, near: 0.05, far: 80 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.8,
        }}

        shadows
        className="three-bg-canvas"
      >
        <Suspense fallback={<LoadingFallback />}>
          <SceneContent />
        </Suspense>
      </Canvas>

      {/* CSS Monitor Overlays for Header and Ticker */}
      <div className="monitor-overlay" style={{ pointerEvents: 'none' }}>
        <HudOverlay />
      </div>

      {/* CRT Effects */}
      <div className="crt-overlay" />
      <div className="vignette-overlay" />
    </div>
  );
}
