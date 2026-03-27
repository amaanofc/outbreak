import { useState, useEffect } from 'react';

const BRIEFING_TEXT = `MERIDIAN CAPITAL — PRIORITY ALERT

At 09:15 EST, our systematic trading infrastructure detected anomalous behavior across multiple asset classes. Initial diagnostics suggest a coordinated attack on our portfolio's statistical relationships.

Your position: Quantitative Analyst, Crisis Response Team.

Your mission: Use the analytical instruments at your disposal to identify the attack's 8 characteristics. Communicate your findings to the team via COMMS. Each correctly identified characteristic will strengthen our defenses.

The portfolio is bleeding. Every second counts.

Stabilize the portfolio before it flatlines.

— MERIDIAN RISK SYSTEMS v3.1`;

export default function Briefing({ onEngage }) {
  const [displayedText, setDisplayedText] = useState('');
  const [showButton, setShowButton] = useState(false);
  const [skipAnimation, setSkipAnimation] = useState(false);

  useEffect(() => {
    if (skipAnimation) {
      setDisplayedText(BRIEFING_TEXT);
      setShowButton(true);
      return;
    }

    let i = 0;
    const interval = setInterval(() => {
      if (i < BRIEFING_TEXT.length) {
        setDisplayedText(BRIEFING_TEXT.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setShowButton(true);
      }
    }, 18);

    return () => clearInterval(interval);
  }, [skipAnimation]);

  const handleClick = () => {
    if (!showButton) {
      setSkipAnimation(true);
    } else if (onEngage) {
      onEngage();
    }
  };

  return (
    <div className="briefing-overlay" onClick={!showButton ? handleClick : undefined}>
      <div className="briefing-content">
        <div className="briefing-logo">OUTBREAK</div>
        <div className="briefing-text">{displayedText}</div>
        {showButton && (
          <button
            className="briefing-start"
            onClick={handleClick}
            style={{ animation: 'enter-up 0.5s ease-out' }}
          >
            ENGAGE
          </button>
        )}
      </div>
    </div>
  );
}
