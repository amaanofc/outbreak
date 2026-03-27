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
import { Suspense, useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

import { Model as Room } from '../models/Empty_room_with_tree.jsx';
import { Model as Desk } from '../models/Office_desk.jsx';
import { Model as RetroComputer } from '../models/Retro_computer_setup_free.jsx';
import { Model as VirusModel } from '../models/Virus.jsx';
import { Model as Book } from '../models/Book.jsx';
import { Model as Phone } from '../models/Office_phone.jsx';
import { Model as Stationery } from '../models/Stationary.jsx';

import { useGameStore } from '../state/gameStore.js';
import LeftPanel from '../components/panels/LeftPanel.jsx';
import CenterPanel from '../components/panels/CenterPanel.jsx';
import RightPanel from '../components/panels/RightPanel.jsx';

/* ─── Camera Fly-In + Parallax ──────────────────────── */
function CinematicCamera() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const flyInProgress = useRef(0);
  const flyInComplete = useRef(false);

  // Camera start (back of room, high up)
  const START_POS = useMemo(() => new THREE.Vector3(0, 6, 8), []);
  // Camera end (seated at desk)
  const END_POS = useMemo(() => new THREE.Vector3(0, 3.2, 2.5), []);
  const LOOK_AT = useMemo(() => new THREE.Vector3(0, 2.5, -2), []);

  useMemo(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame((_, delta) => {
    // Fly-in animation (ease-out over ~3 seconds)
    if (!flyInComplete.current) {
      flyInProgress.current = Math.min(1, flyInProgress.current + delta * 0.35);
      const t = 1 - Math.pow(1 - flyInProgress.current, 3); // ease-out cubic

      camera.position.lerpVectors(START_POS, END_POS, t);
      camera.lookAt(LOOK_AT);

      if (flyInProgress.current >= 1) {
        flyInComplete.current = true;
      }
      return;
    }

    // Mouse parallax (subtle, after fly-in)
    target.current.x += (mouse.current.x * 0.15 - target.current.x) * 0.04;
    target.current.y += (-mouse.current.y * 0.08 - target.current.y) * 0.04;
    camera.position.x = END_POS.x + target.current.x;
    camera.position.y = END_POS.y + target.current.y;
    camera.lookAt(LOOK_AT);
  });

  return null;
}

/* ─── Scene Lighting (no SSAO — only point lights + ambient) ── */
function RoomLighting() {
  return (
    <>
      <ambientLight intensity={0.06} color="#0a0a1e" />
      {/* Desk spotlight */}
      <spotLight
        position={[0, 6, 0]}
        angle={0.6}
        penumbra={0.8}
        intensity={0.4}
        color="#c4b08a"
        distance={12}
        decay={2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Monitor glow — blue tint */}
      <pointLight position={[0, 3, -1]} intensity={0.12} color="#3355aa" distance={5} decay={2} />
      {/* Red virus accent */}
      <pointLight position={[-3, 2, 0]} intensity={0.06} color="#aa2222" distance={4} decay={2} />
      {/* Warm fill from right */}
      <pointLight position={[3, 2, 0]} intensity={0.03} color="#553311" distance={4} decay={2} />
    </>
  );
}

/* ─── 3D Scene Content ──────────────────────────────── */
function SceneContent() {
  return (
    <>
      <CinematicCamera />
      <RoomLighting />

      {/* Room — base (scale 0.01 already baked in) */}
      <Room position={[0, 0, 0]} />

      {/* Desk — scaled to fit room
          office_desk positions are in ~100-unit space, scale brings to room-size */}
      <Desk
        scale={[0.035, 0.035, 0.035]}
        position={[0, 0, -1.5]}
        rotation={[0, Math.PI, 0]}
      />

      {/* Retro Computer — on desk surface
          rotation-x: -90deg already in model, needs re-orientation */}
      <RetroComputer
        scale={[1.8, 1.8, 1.8]}
        position={[0, 2.62, -2.2]}
        rotation={[0, Math.PI, 0]}
      />

      {/* Props — scattered around desk */}
      <Book
        scale={[0.4, 0.4, 0.4]}
        position={[-1.2, 2.55, -1.0]}
        rotation={[0, 0.3, 0]}
      />
      <Phone
        scale={[0.008, 0.008, 0.008]}
        position={[1.5, 2.6, -1.2]}
        rotation={[0, -0.4, 0]}
      />
      <Stationery
        scale={[0.25, 0.25, 0.25]}
        position={[1.0, 2.55, -1.5]}
        rotation={[0, 0.6, 0]}
      />

      {/* Virus Model — floating near left side of desk */}
      <VirusModel
        scale={[0.015, 0.015, 0.015]}
        position={[-2.5, 3.5, -2.0]}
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
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 6, 8], fov: 55, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.7,
        }}
        shadows
        className="three-bg-canvas"
      >
        <Suspense fallback={null}>
          <SceneContent />
          {/* Bloom for virus glow only — no SSAO */}
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.8}
              luminanceSmoothing={0.3}
              intensity={1.2}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.3} darkness={0.8} />
          </EffectComposer>
        </Suspense>
      </Canvas>

      {/* CSS Monitor Overlays — proven hybrid approach */}
      <div className="monitor-overlay">
        <HudOverlay />

        <div className="monitor-row">
          <div className="monitor-frame monitor-frame-left">
            <LeftPanel />
          </div>
          <div className="monitor-frame monitor-frame-center">
            <CenterPanel />
          </div>
          <div className="monitor-frame monitor-frame-right">
            <RightPanel />
          </div>
        </div>
      </div>

      {/* CRT Effects */}
      <div className="crt-overlay" />
      <div className="vignette-overlay" />
    </div>
  );
}
