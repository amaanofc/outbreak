import { useGameStore } from '../state/gameStore.js';

export default function Debrief() {
  const gamePhase = useGameStore(s => s.gamePhase);
  const characteristics = useGameStore(s => s.characteristics);
  const portfolio = useGameStore(s => s.portfolio);
  const restart = useGameStore(s => s.restart);

  const won = gamePhase === 'won';
  const unlockedCount = characteristics.filter(c => c.unlocked).length;

  return (
    <div className="debrief-overlay">
      <div className="debrief-content">
        <div className={`debrief-result ${won ? 'won' : 'lost'}`}>
          {won ? 'STABILIZED' : 'FLATLINED'}
        </div>
        <div className="debrief-summary">
          {won
            ? `All 8 attack vectors identified and neutralized. Portfolio stabilized at ${portfolio.health.toFixed(0)}%. The team's coordinated response prevented total collapse.`
            : `Portfolio health reached 0%. Only ${unlockedCount}/8 attack vectors were identified before the fund collapsed. The cascade was not contained.`
          }
        </div>

        <div className="debrief-chars">
          {characteristics.map(char => (
            <div key={char.id} className="debrief-char">
              <div className="debrief-char-status">
                {char.unlocked ? '✅' : '❌'}
              </div>
              <div>
                <div className="debrief-char-name">{char.displayLabel}</div>
                <div className="debrief-char-truth">{char.groundTruth}</div>
              </div>
            </div>
          ))}
        </div>

        <button className="debrief-restart" onClick={restart}>
          RESTART
        </button>
      </div>
    </div>
  );
}
