import { useEffect, useState } from 'react';
import { useGameStore } from './state/gameStore.js';
import { useWebSocket } from './hooks/useWebSocket.js';
import Briefing from './scenes/Briefing.jsx';
import BootSequence from './scenes/BootSequence.jsx';
import GameScene from './scenes/GameScene.jsx';
import Debrief from './scenes/Debrief.jsx';
import PhoneOverlay from './components/ui/PhoneOverlay.jsx';
import BookOverlay from './components/ui/BookOverlay.jsx';
import './index.css';

/* ─── Unlock Flash Overlay ──────────────────────────── */
function UnlockFlash() {
  const lastUnlock = useGameStore(s => s.lastUnlock);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (lastUnlock) {
      setLabel(lastUnlock.label);
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [lastUnlock]);

  if (!visible) return null;

  return (
    <div className="unlock-flash-overlay">
      <div className="unlock-flash-content">
        <div className="unlock-flash-label">✓ CHARACTERISTIC IDENTIFIED</div>
        <div className="unlock-flash-title">{label}</div>
      </div>
    </div>
  );
}

/* ─── Main App ──────────────────────────────────────── */
export default function App() {
  const gamePhase = useGameStore(s => s.gamePhase);
  const isConnected = useGameStore(s => s.isConnected);
  const startGame = useGameStore(s => s.startGame);
  const setSendMessage = useGameStore(s => s.setSendMessage);

  // Connect WebSocket
  const { sendMessage } = useWebSocket();

  // Store sendMessage function in Zustand so gameStore can use it
  useEffect(() => {
    setSendMessage(sendMessage);
  }, [sendMessage, setSendMessage]);

  const handleBriefingComplete = () => {
    // Transition: briefing → booting (wait for WS)
    useGameStore.setState({ gamePhase: 'booting' });
  };

  const handleBootComplete = () => {
    // Transition: booting → playing
    startGame();
  };

  return (
    <>
      {gamePhase === 'briefing' && (
        <Briefing onEngage={handleBriefingComplete} />
      )}

      {gamePhase === 'booting' && (
        <BootSequence isConnected={isConnected} onComplete={handleBootComplete} />
      )}

      {(gamePhase === 'playing' || gamePhase === 'won' || gamePhase === 'lost') && (
        <>
          <GameScene />
          <PhoneOverlay />
          <BookOverlay />
        </>
      )}

      {(gamePhase === 'won' || gamePhase === 'lost') && <Debrief />}

      {gamePhase === 'playing' && <UnlockFlash />}
    </>
  );
}
