import { useStoryStore } from '../../state/storyStore.js';
import { useEffect, useState } from 'react';

// Re-importing STORY_NODES from the store directly here just for UI rendering
const STORY_NODES = {
  boot: {
    caller: 'TEAM NOVA',
    dialogue: "We're seeing massive volatility spikes on MRDX. Anomaly detection is screaming spoofing. What's your read?",
    timeLimit: 60,
    choices: [
      { id: 'A', text: 'Classic spoofing. Cancel the algorithms.' },
      { id: 'B', text: 'It\'s an absorption attempt. Hold the bid.' },
      { id: 'C', text: 'Liquidate MRDX immediately.' }
    ]
  },
  correlation_crash: {
    caller: 'MERIDIAN RISK',
    dialogue: "MRDX holds, but the contagion is spreading. HAZE and VOLK just decoupled by 3 standard deviations. Do we hedge or dump the paired strategy?",
    timeLimit: 45,
    choices: [
      { id: 'A', text: 'Dump HAZE, it is toxic.' },
      { id: 'B', text: 'Hedge both via VIX exposure.' },
      { id: 'C', text: 'Ride it out. It is mean-reverting.' }
    ]
  },
  victory: {
    caller: 'MD',
    dialogue: "You stabilized the book. It was a coordinated attack by another fund. Outstanding work, analyst.",
    timeLimit: 0,
    choices: []
  }
};

export default function PhoneOverlay() {
  const isPhoneActive = useStoryStore(s => s.isPhoneActive);
  const currentNodeId = useStoryStore(s => s.currentNodeId);
  const timeRemaining = useStoryStore(s => s.timeRemaining);
  const makeChoice = useStoryStore(s => s.makeChoice);
  const tickTimer = useStoryStore(s => s.tickTimer);

  useEffect(() => {
    if (!isPhoneActive) return;
    const interval = setInterval(tickTimer, 1000);
    return () => clearInterval(interval);
  }, [isPhoneActive, tickTimer]);

  if (!isPhoneActive) return null;

  const node = STORY_NODES[currentNodeId];
  if (!node) return null;

  const timerPercent = (timeRemaining / node.timeLimit) * 100;

  return (
    <div style={{
      position: 'fixed', top: '70vh', left: '50%', transform: 'translateX(-50%)',
      zIndex: 100, pointerEvents: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      fontFamily: '"Share Tech Mono", monospace',
      width: '100%', maxWidth: 850
    }}>
      {/* Sleek bottom-docked cinematic dialogue bar */}
      <div style={{
        backgroundColor: 'rgba(5, 12, 18, 0.70)', // Transparent dark

        borderTop: '1px solid rgba(0, 170, 255, 0.5)',
        borderBottom: '1px solid rgba(0, 170, 255, 0.5)',
        width: '100%',
        padding: '15px 30px', // Vertically smaller
        position: 'relative',
        boxShadow: '0 0 20px rgba(0, 170, 255, 0.1)',
        backdropFilter: 'blur(3px)'
      }}>
        {/* Caller ID Tag */}
        <div style={{ 
          position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)',
          backgroundColor: 'rgba(0, 170, 255, 0.8)', color: '#000', padding: '2px 15px',
          fontWeight: 'bold', letterSpacing: 2, fontSize: 12,
          clipPath: 'polygon(10% 0, 90% 0, 100% 100%, 0% 100%)'
        }}>
          CALLER: {node.caller}
        </div>

        {/* Dialogue Text */}
        <div style={{ 
          color: 'rgba(255, 255, 255, 0.9)', fontSize: 18, lineHeight: 1.4, // Lighter text
          textAlign: 'center', margin: '10px 0'
        }}>
          {node.dialogue}
        </div>

        {/* Audio Waveform decorative separator */}
        <div style={{
          display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3,
          margin: '12px 0', opacity: 0.4
        }}>
          <div style={{width: 20, height: 1, background: '#00aaff'}} />
          {Array.from({length: 15}).map((_, i) => (
            <div key={i} style={{
              width: 2, height: 3 + Math.random() * 8, background: '#00aaff', borderRadius: 1
            }} />
          ))}
          <div style={{width: 20, height: 1, background: '#00aaff'}} />
        </div>

        {/* Choices Container */}
        {node.choices.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
            {node.choices.map((c, i) => (
              <button
                key={c.id}
                onClick={() => makeChoice(c.id)}
                style={{
                  background: 'rgba(0, 170, 255, 0.05)', border: '1px solid rgba(0, 170, 255, 0.2)',
                  padding: '6px 15px', color: '#00aaff', cursor: 'pointer',
                  fontSize: 15, transition: 'all 0.2s', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 10
                }}
                onMouseOver={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(0,170,255,0.2)'; }}
                onMouseOut={(e) => { e.currentTarget.style.color = '#00aaff'; e.currentTarget.style.background = 'rgba(0, 170, 255, 0.05)'; }}
              >
                <div style={{ 
                  background: 'rgba(0, 170, 255, 0.6)', color: '#000', padding: '1px 6px', 
                  fontWeight: 'bold', fontSize: 12 
                }}>
                  {i + 1}
                </div>
                {c.text}
              </button>
            ))}
          </div>
        )}

        {/* Time Limit Warning Bar */}
        {node.timeLimit > 0 && (
          <div style={{ position: 'absolute', bottom: -5, left: 0, right: 0, height: 3, background: 'rgba(0,0,0,0.5)' }}>
            <div style={{
              height: '100%', width: `${timerPercent}%`,
              background: timeRemaining > 15 ? '#00aaff' : '#ff3333',
              transition: 'width 1s linear'
            }} />
          </div>
        )}
      </div>
    </div>
  );
}
