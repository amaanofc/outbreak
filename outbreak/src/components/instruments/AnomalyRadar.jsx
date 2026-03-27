import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';
import { zScore } from '../../utils/helpers.js';

export default function AnomalyRadar() {
  const marketData = useGameStore(s => s.marketData);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData?.assets) return null;

  const anomalies = marketData.assets.map(a => {
    const hist = a.history || a.priceHistory || [];
    const priceZ = hist.length > 2 ? zScore(hist) : 0;
    // WS payload may not have volumeHistory — derive from change
    const volZ = typeof a.rv === 'number' ? (a.rv - 0.2) / 0.1 : 0;
    const flowZ = typeof a.bidPressure === 'number' ? (a.bidPressure - 0.5) / 0.15 : 0;

    return {
      symbol: a.symbol,
      priceZ,
      volZ,
      flowZ,
      maxZ: Math.max(Math.abs(priceZ), Math.abs(volZ), Math.abs(flowZ)),
      isAnomaly: Math.max(Math.abs(priceZ), Math.abs(volZ), Math.abs(flowZ)) > 2,
    };
  });

  const handleClip = () => {
    const alerts = anomalies
      .filter(a => a.isAnomaly)
      .map(a => `${a.symbol}: Z=${a.maxZ.toFixed(1)}`);
    addAttachment({
      type: 'anomaly',
      title: 'Anomaly Radar',
      data: alerts.length > 0 ? `Anomalies: ${alerts.join(', ')}` : 'No significant anomalies detected',
    });
  };

  const getBarColor = (z) => {
    const absZ = Math.abs(z);
    if (absZ > 3) return '#ee3333';
    if (absZ > 2) return '#ff8c00';
    if (absZ > 1) return '#886030';
    return '#2a3a4a';
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#886030' }}>ANOMALY RADAR</span>
        <span style={{ fontSize: 9, color: '#1a2e3e', marginLeft: 8 }}>Z-Score Deviations (30-tick)</span>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area" style={{ padding: 12, overflow: 'auto' }}>
        <div style={{ display: 'flex', gap: 20, marginBottom: 10, fontSize: 9, color: '#2a3a4a' }}>
          <span>■ Price Z</span>
          <span>■ Volume Z</span>
          <span>■ Flow Z</span>
          <span style={{ marginLeft: 'auto', color: '#ee3333' }}>{'> 2σ = ANOMALY'}</span>
        </div>

        {anomalies.map(a => (
          <div key={a.symbol} style={{ marginBottom: 10 }}>
            <div className="anomaly-row">
              <div className="anomaly-symbol" style={{ color: ASSET_COLORS[a.symbol] }}>{a.symbol}</div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {[
                  { label: 'PRC', value: a.priceZ },
                  { label: 'VOL', value: a.volZ },
                  { label: 'FLW', value: a.flowZ },
                ].map(m => (
                  <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 24, fontSize: 8, color: '#2a3a4a' }}>{m.label}</span>
                    <div className="anomaly-bar-container">
                      <div
                        className="anomaly-bar"
                        style={{
                          width: `${Math.min(Math.abs(m.value) * 20, 100)}%`,
                          background: getBarColor(m.value),
                          marginLeft: m.value < 0 ? 'auto' : 0,
                        }}
                      />
                    </div>
                    <span className={`anomaly-value ${Math.abs(m.value) > 2 ? 'anomaly-alert' : ''}`}>
                      {m.value >= 0 ? '+' : ''}{m.value.toFixed(2)}σ
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
