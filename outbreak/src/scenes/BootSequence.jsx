/**
 * Boot Sequence Screen — shown while WebSocket connects.
 * Prevents race conditions with undefined data.
 */
import { useState, useEffect } from 'react';

const BOOT_LINES = [
  '> MERIDIAN RISK SYSTEMS v3.1.4',
  '> Initializing kernel...',
  '> Loading threat detection modules...',
  '> Connecting to market data feed...',
  '> Establishing secure WebSocket tunnel...',
  '> Authenticating crisis response credentials...',
  '> Syncing portfolio state...',
  '> Calibrating analytical instruments...',
  '> System ready.',
];

export default function BootSequence({ isConnected, onComplete }) {
  const [lines, setLines] = useState([]);
  const [lineIndex, setLineIndex] = useState(0);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (lineIndex < BOOT_LINES.length) {
      const delay = 200 + Math.random() * 300;
      const timer = setTimeout(() => {
        setLines(prev => [...prev, BOOT_LINES[lineIndex]]);
        setLineIndex(prev => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [lineIndex]);

  useEffect(() => {
    if (lineIndex >= BOOT_LINES.length && isConnected) {
      const timer = setTimeout(() => {
        setComplete(true);
        onComplete?.();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [lineIndex, isConnected, onComplete]);

  return (
    <div className="briefing-overlay" style={{ justifyContent: 'flex-start', paddingTop: '15vh' }}>
      <div style={{ maxWidth: 600, padding: '0 40px', width: '100%' }}>
        <div style={{
          fontSize: 24,
          color: '#991a1a',
          letterSpacing: 6,
          fontFamily: 'var(--font-mono)',
          fontWeight: 'bold',
          marginBottom: 40,
          textShadow: '0 0 20px rgba(180,30,30,0.3)',
        }}>
          OUTBREAK
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, lineHeight: 2.0 }}>
          {lines.map((line, i) => (
            <div key={i} style={{
              color: i === lines.length - 1 ? '#4a9fff' : '#2a3a4a',
              animation: 'enter-fade 0.3s ease',
            }}>
              {line}
            </div>
          ))}
          {lineIndex < BOOT_LINES.length && (
            <span style={{ color: '#4a9fff', animation: 'pulse-red 1s ease infinite' }}>▊</span>
          )}
        </div>

        {!isConnected && lineIndex >= BOOT_LINES.length && (
          <div style={{
            marginTop: 30,
            color: '#cc3333',
            fontSize: 12,
            fontFamily: 'var(--font-mono)',
            animation: 'pulse-red 2s ease infinite',
          }}>
            ⚠ Waiting for server connection...
          </div>
        )}

        {isConnected && lineIndex >= BOOT_LINES.length && (
          <div style={{
            marginTop: 30,
            color: '#44aa44',
            fontSize: 12,
            fontFamily: 'var(--font-mono)',
          }}>
            ✓ Connection established. Entering war room...
          </div>
        )}
      </div>
    </div>
  );
}
