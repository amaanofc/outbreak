import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';
import { formatPrice } from '../../utils/helpers.js';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function PairsMonitor() {
  const marketData = useGameStore(s => s.marketData);
  const selectedPairA = useGameStore(s => s.selectedPairA);
  const selectedPairB = useGameStore(s => s.selectedPairB);
  const setSelectedPairA = useGameStore(s => s.setSelectedPairA);
  const setSelectedPairB = useGameStore(s => s.setSelectedPairB);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData?.assets) return null;

  const assetA = marketData.assets.find(a => a.symbol === selectedPairA);
  const assetB = marketData.assets.find(a => a.symbol === selectedPairB);

  if (!assetA || !assetB) return null;

  const histA = assetA.history || assetA.priceHistory || [];
  const histB = assetB.history || assetB.priceHistory || [];
  const minLen = Math.min(histA.length, histB.length);
  const spreadData = [];
  for (let i = Math.max(0, minLen - 100); i < minLen; i++) {
    spreadData.push({
      tick: i,
      spread: histA[i] - histB[i],
    });
  }

  // Simple cointegration proxy (correlation of returns)
  const idxA = marketData.assets.findIndex(a => a.symbol === selectedPairA);
  const idxB = marketData.assets.findIndex(a => a.symbol === selectedPairB);
  const corr = marketData.correlationMatrix[idxA]?.[idxB] ?? 0;

  const handleClip = () => {
    addAttachment({
      type: 'pairs',
      title: `Pairs: ${selectedPairA}/${selectedPairB}`,
      data: `${selectedPairA}↔${selectedPairB} spread: ${formatPrice(spreadData[spreadData.length-1]?.spread || 0)}, correlation: ${corr.toFixed(2)}`,
    });
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#4488cc' }}>PAIRS MONITOR</span>
        <select
          className="game-select"
          value={selectedPairA}
          onChange={e => setSelectedPairA(e.target.value)}
        >
          {marketData.assets.map(a => (
            <option key={a.symbol} value={a.symbol}>{a.symbol}</option>
          ))}
        </select>
        <span style={{ color: '#2a3a4a', fontSize: 10 }}>↔</span>
        <select
          className="game-select"
          value={selectedPairB}
          onChange={e => setSelectedPairB(e.target.value)}
        >
          {marketData.assets.map(a => (
            <option key={a.symbol} value={a.symbol}>{a.symbol}</option>
          ))}
        </select>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area">
        <div style={{ fontSize: 9, marginBottom: 6, display: 'flex', justifyContent: 'space-between', color: '#2a3a4a' }}>
          <span>
            Spread: <span style={{ color: '#ccc' }}>{formatPrice(spreadData[spreadData.length-1]?.spread || 0)}</span>
          </span>
          <span>
            Corr: <span style={{ color: corr < 0.3 ? '#ee3333' : corr < 0.6 ? '#ff8c00' : '#44aa44' }}>
              {corr.toFixed(3)}
            </span>
          </span>
        </div>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={spreadData}>
            <XAxis dataKey="tick" hide />
            <YAxis domain={['auto', 'auto']} hide />
            <Tooltip
              contentStyle={{
                background: '#0a0e18',
                border: '1px solid #1c2a3a',
                borderRadius: 4,
                fontSize: 10,
                fontFamily: 'Share Tech Mono',
                color: '#8899aa',
              }}
              formatter={(value) => [formatPrice(value), 'Spread']}
            />
            <Line
              type="monotone"
              dataKey="spread"
              stroke="#ee8800"
              strokeWidth={2}
              dot={false}
              animationDuration={0}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="alerts-area">
        <div style={{ color: '#661a1a', marginBottom: 4, letterSpacing: 1, fontSize: 9 }}>PAIR STATUS</div>
        {corr < 0.2 && (
          <div className="alert-item alert-critical">
            ⚠ {selectedPairA}↔{selectedPairB} correlation breakdown — cointegration lost
          </div>
        )}
        {corr >= 0.2 && corr < 0.5 && (
          <div className="alert-item alert-warning">
            ⚠ {selectedPairA}↔{selectedPairB} correlation weakening — monitor closely
          </div>
        )}
        {corr >= 0.5 && (
          <div className="alert-item alert-info">
            ℹ {selectedPairA}↔{selectedPairB} pair relationship intact
          </div>
        )}
      </div>
    </div>
  );
}
