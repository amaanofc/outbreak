import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';

function getCorrColor(val) {
  if (val >= 0.7) return '#22aa44';
  if (val >= 0.3) return '#66cc66';
  if (val >= 0) return '#444';
  if (val >= -0.3) return '#cc6644';
  return '#ee3333';
}

export default function CorrelationHeatmap() {
  const marketData = useGameStore(s => s.marketData);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData) return null;

  const symbols = marketData.assets.map(a => a.symbol);
  const matrix = marketData.correlationMatrix;
  const n = symbols.length;

  const handleClip = () => {
    const anomalies = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (matrix[i][j] < 0.2) {
          anomalies.push(`${symbols[i]}↔${symbols[j]}: ${matrix[i][j].toFixed(2)}`);
        }
      }
    }
    addAttachment({
      type: 'correlation',
      title: 'Corr Matrix (30min)',
      data: anomalies.length > 0
        ? `Low correlations detected: ${anomalies.join(', ')}`
        : 'Correlations within normal range',
    });
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#2a6a9a' }}>ROLLING CORRELATION MATRIX</span>
        <span style={{ fontSize: 9, color: '#1a2e3e', marginLeft: 8 }}>30-min window</span>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area" style={{ padding: 12, overflow: 'auto' }}>
        <div
          className="heatmap-grid"
          style={{
            gridTemplateColumns: `40px repeat(${n}, 1fr)`,
            gridTemplateRows: `24px repeat(${n}, 1fr)`,
          }}
        >
          {/* Header row */}
          <div className="heatmap-header" />
          {symbols.map(s => (
            <div key={`h_${s}`} className="heatmap-header" style={{ color: ASSET_COLORS[s], fontSize: 9 }}>
              {s}
            </div>
          ))}

          {/* Data rows */}
          {symbols.map((rowSym, i) => (
            <>
              <div key={`r_${rowSym}`} className="heatmap-header" style={{ color: ASSET_COLORS[rowSym], fontSize: 9 }}>
                {rowSym}
              </div>
              {symbols.map((colSym, j) => {
                const val = matrix[i][j];
                return (
                  <div
                    key={`${i}_${j}`}
                    className="heatmap-cell"
                    style={{
                      background: i === j ? 'rgba(255,255,255,0.05)' : `${getCorrColor(val)}22`,
                      color: getCorrColor(val),
                      fontSize: 9,
                      borderRadius: 2,
                    }}
                  >
                    {val.toFixed(2)}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>

      <div className="alerts-area">
        <div style={{ color: '#661a1a', marginBottom: 4, letterSpacing: 1, fontSize: 9 }}>CORR BREAKS</div>
        {(() => {
          const breaks = [];
          for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
              if (matrix[i][j] < 0.15) {
                breaks.push(
                  <div key={`${i}_${j}`} className="alert-item alert-critical">
                    ⚠ {symbols[i]}↔{symbols[j]} corr: {matrix[i][j].toFixed(2)} — breakdown
                  </div>
                );
              }
            }
          }
          return breaks.slice(0, 3);
        })()}
      </div>
    </div>
  );
}
