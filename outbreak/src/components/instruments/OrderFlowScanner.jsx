import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';
import { formatPercent } from '../../utils/helpers.js';

export default function OrderFlowScanner() {
  const marketData = useGameStore(s => s.marketData);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData) return null;

  const handleClip = () => {
    const imbalances = marketData.assets
      .filter(a => Math.abs(a.bidPressure - 0.5) > 0.15)
      .map(a => `${a.symbol}: ${a.bidPressure > 0.5 ? 'bid' : 'ask'} pressure ${(Math.abs(a.bidPressure - 0.5) * 200).toFixed(0)}%`);
    addAttachment({
      type: 'order_flow',
      title: 'Order Flow Snapshot',
      data: imbalances.length > 0 ? imbalances.join(', ') : 'Order flow balanced',
    });
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#886030' }}>ORDER FLOW SCANNER</span>
        <span style={{ fontSize: 9, color: '#1a2e3e', marginLeft: 8 }}>Real-time bid/ask imbalance</span>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area" style={{ padding: 12, overflow: 'auto' }}>
        {marketData.assets.map(a => {
          const bidPct = (a.bidPressure * 100).toFixed(0);
          const askPct = ((1 - a.bidPressure) * 100).toFixed(0);
          const imbalance = Math.abs(a.bidPressure - 0.5) > 0.15;

          return (
            <div key={a.symbol} style={{ marginBottom: 8 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 10,
                marginBottom: 3,
                color: ASSET_COLORS[a.symbol],
              }}>
                <span style={{ fontWeight: 'bold' }}>{a.symbol}</span>
                <span style={{ color: imbalance ? '#ee3333' : '#446644' }}>
                  {imbalance ? '⚠ IMBALANCE' : 'BALANCED'}
                </span>
              </div>
              <div className="flow-bar">
                <div className="flow-bid" style={{ width: `${bidPct}%` }} />
                <div className="flow-ask" style={{ width: `${askPct}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#2a3a4a' }}>
                <span>BID {bidPct}%</span>
                <span>ASK {askPct}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="alerts-area">
        <div style={{ color: '#661a1a', marginBottom: 4, letterSpacing: 1, fontSize: 9 }}>FLOW ANOMALIES</div>
        {marketData.assets
          .filter(a => Math.abs(a.bidPressure - 0.5) > 0.2)
          .slice(0, 3)
          .map(a => (
            <div key={a.symbol} className="alert-item alert-critical">
              ⚠ {a.symbol} — {a.bidPressure > 0.5 ? 'heavy bid pressure' : 'ask-side dominance'}, potential {a.bidPressure > 0.5 ? 'accumulation' : 'distribution'}
            </div>
          ))
        }
      </div>
    </div>
  );
}
