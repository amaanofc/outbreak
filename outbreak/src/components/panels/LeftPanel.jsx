import { useGameStore } from '../../state/gameStore.js';
import { formatPercent } from '../../utils/helpers.js';

const LABEL_POSITIONS = [
  { top: '-24px', left: '50%', transform: 'translateX(-50%)', align: 'center', direction: 'top' },
  { top: '12px', right: '-120px', align: 'left', direction: 'right' },
  { top: '50px', right: '-115px', align: 'left', direction: 'right' },
  { bottom: '50px', right: '-118px', align: 'left', direction: 'right' },
  { bottom: '12px', left: '50%', transform: 'translateX(-50%)', align: 'center', direction: 'bottom' },
  { bottom: '50px', left: '-118px', align: 'right', direction: 'left' },
  { top: '50px', left: '-115px', align: 'right', direction: 'left' },
  { top: '12px', left: '-120px', align: 'right', direction: 'left' },
];

export default function LeftPanel() {
  const virusIntensity = useGameStore(s => s.virusIntensity);
  const characteristics = useGameStore(s => s.characteristics);
  const portfolio = useGameStore(s => s.portfolio);
  const unlockedCount = characteristics.filter(c => c.unlocked).length;

  const blobScale = 0.6 + virusIntensity * 0.4;

  const getHealthClass = () => {
    if (portfolio.health < 25) return 'vital-critical';
    if (portfolio.health < 50) return 'vital-warning';
    return 'vital-nominal';
  };

  const getVarLabel = () => {
    if (portfolio.var24h > 0.5) return { text: 'EXTREME', cls: 'vital-critical' };
    if (portfolio.var24h > 0.3) return { text: 'HIGH', cls: 'vital-warning' };
    return { text: 'ELEVATED', cls: 'vital-warning' };
  };

  const getLiqLabel = () => {
    if (portfolio.liquidity > 0.7) return { text: 'NOMINAL', cls: 'vital-nominal' };
    if (portfolio.liquidity > 0.4) return { text: 'STRESSED', cls: 'vital-warning' };
    return { text: 'CRITICAL', cls: 'vital-critical' };
  };

  const varInfo = getVarLabel();
  const liqInfo = getLiqLabel();

  return (
    <div className="monitor-panel monitor-left">
      <div className="panel-header panel-header-left">
        <div className="panel-title panel-title-left">CONTAINMENT</div>
        <div className="panel-subtitle">{unlockedCount}/8</div>
        <div style={{ marginLeft: 'auto' }}>
          <span className="game-header-status" style={{ fontSize: 9 }}>● ACTIVE</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minHeight: 0 }}>
        {/* Virus Blob */}
        <div className="virus-container">
          <div className="virus-blob-wrapper" style={{
            transform: `scale(${blobScale})`,
            filter: virusIntensity > 0.7 ? `drop-shadow(0 0 ${virusIntensity * 20}px rgba(200,30,30,0.3))` : 'none',
          }}>
            <div className="blob-ring blob-ring-outer"
              style={{ opacity: 0.5 + virusIntensity * 0.5, background: `rgba(${Math.floor(30 * virusIntensity)}, 4, 4, 1)` }} />
            <div className="blob-ring blob-ring-mid"
              style={{ background: `rgba(${Math.floor(46 * virusIntensity + 10)}, 6, 6, 1)` }} />
            <div className="blob-ring blob-ring-inner"
              style={{ background: `rgba(${Math.floor(54 * virusIntensity + 10)}, 8, 8, 1)` }} />
            <div className="blob-ring blob-ring-core"
              style={{ background: `rgba(${Math.floor(74 * virusIntensity + 10)}, 10, 10, 1)` }} />
            <div className="blob-ring blob-ring-nucleus"
              style={{ background: `rgba(${Math.floor(104 * virusIntensity + 10)}, 12, 12, 1)` }} />

            {characteristics.map((char, i) => {
              const pos = LABEL_POSITIONS[i] || LABEL_POSITIONS[0];
              const isTop = pos.direction === 'top';
              const isBottom = pos.direction === 'bottom';
              const isLeft = pos.direction === 'left';

              return (
                <div
                  key={char.id}
                  className={`char-label ${char.unlocked ? 'unlocked' : ''}`}
                  style={{
                    ...pos,
                    flexDirection: isLeft ? 'row-reverse' : 'row',
                  }}
                >
                  {(isTop || isBottom) ? (
                    <div style={{ textAlign: 'center' }}>
                      {isTop && <div className="char-label-text">{char.unlocked ? char.displayLabel : '████████'}</div>}
                      <div style={{ width: 1, height: 14, background: char.unlocked ? '#ee6622' : '#1c1c1c', margin: '1px auto' }} />
                      {isBottom && <div className="char-label-text">{char.unlocked ? char.displayLabel : '████████'}</div>}
                    </div>
                  ) : (
                    <>
                      <div className="char-label-line" style={{ background: char.unlocked ? '#ee6622' : '#181818' }} />
                      <span className="char-label-text">
                        {char.unlocked ? char.displayLabel : '████████'}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{
            position: 'absolute',
            bottom: 6,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 8,
            color: '#3a2020',
            whiteSpace: 'nowrap',
          }}>
            {unlockedCount} / 8 identified
          </div>
        </div>

        {/* Firm Vitals */}
        <div className="vitals-panel" style={{ borderTop: '1px solid #180808' }}>
          <div className="vitals-title">FIRM VITALS</div>

          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label">PORTFOLIO</span>
              <span className={getHealthClass()}>{portfolio.health.toFixed(0)}%</span>
            </div>
            <div className="vital-bar vital-bar-red">
              <div className="vital-bar-fill" style={{ width: `${portfolio.health}%` }} />
            </div>
          </div>

          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label">24H VaR</span>
              <span className={varInfo.cls}>{varInfo.text}</span>
            </div>
            <div className="vital-bar vital-bar-orange">
              <div className="vital-bar-fill" style={{ width: `${portfolio.var24h * 100}%` }} />
            </div>
          </div>

          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label">DRAWDOWN</span>
              <span className="vital-warning">{formatPercent(portfolio.drawdown)}</span>
            </div>
            <div className="vital-bar vital-bar-orange">
              <div className="vital-bar-fill" style={{ width: `${Math.abs(portfolio.drawdown) * 200}%` }} />
            </div>
          </div>

          <div className="vital-row">
            <div className="vital-header">
              <span className="vital-label">LIQUIDITY</span>
              <span className={liqInfo.cls}>{liqInfo.text}</span>
            </div>
            <div className="vital-bar vital-bar-green">
              <div className="vital-bar-fill" style={{ width: `${portfolio.liquidity * 100}%` }} />
            </div>
          </div>

          <div style={{ borderTop: '1px solid #180808', paddingTop: 6, marginTop: 4 }}>
            <div style={{ fontSize: 8, color: '#2e1010', marginBottom: 2 }}>THREAT LEVEL</div>
            <div className={portfolio.health < 30 ? 'vital-critical' : 'vital-warning'} style={{ fontSize: 14, fontWeight: 'bold' }}>
              {portfolio.health < 20 ? 'TERMINAL' : portfolio.health < 40 ? 'CRITICAL' : portfolio.health < 60 ? 'SEVERE' : 'ELEVATED'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
