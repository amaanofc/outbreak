import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';
import { formatPrice, formatPercent } from '../../utils/helpers.js';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine } from 'recharts';

export default function PriceMonitor() {
  const marketData = useGameStore(s => s.marketData);
  const selectedAsset = useGameStore(s => s.selectedAsset);
  const setSelectedAsset = useGameStore(s => s.setSelectedAsset);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData?.assets) return null;

  const asset = marketData.assets.find(a => a.symbol === selectedAsset);
  if (!asset) return null;

  const history = asset.history || asset.priceHistory || [];
  const price = asset.price ?? asset.currentPrice ?? 0;
  const chartData = history.slice(-100).map((p, i) => ({ tick: i, price: p }));

  const handleClip = () => {
    addAttachment({
      type: 'price_monitor',
      title: `${asset.symbol} Price (${formatPrice(price)})`,
      data: `${asset.symbol} at ${formatPrice(price)}, change: ${formatPercent(asset.change)}`,
    });
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        {marketData.assets.map(a => (
          <div
            key={a.symbol}
            className="asset-chip"
            style={{
              background: selectedAsset === a.symbol ? `${ASSET_COLORS[a.symbol]}18` : 'transparent',
              border: `1px solid ${selectedAsset === a.symbol ? ASSET_COLORS[a.symbol] : '#1a1a2a'}`,
              color: ASSET_COLORS[a.symbol],
              cursor: 'pointer',
              fontWeight: selectedAsset === a.symbol ? 'bold' : 'normal',
            }}
            onClick={() => setSelectedAsset(a.symbol)}
          >
            {a.symbol}
            <span style={{ marginLeft: 6, color: a.change >= 0 ? '#44aa44' : '#ee3333' }}>
              {formatPrice(a.price ?? a.currentPrice)} {a.change >= 0 ? '▲' : '▼'}
            </span>
            <span style={{ marginLeft: 4, fontSize: 9, opacity: 0.6 }}>
              {formatPercent(a.change)}
            </span>
          </div>
        ))}
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area" style={{ width: '100%', minHeight: 400, flex: 1 }}>
        <ResponsiveContainer width="100%" height={380}>
          <LineChart data={chartData}>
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
              formatter={(value) => [formatPrice(value), 'Price']}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={ASSET_COLORS[selectedAsset] || '#4a9fff'}
              strokeWidth={2}
              dot={false}
              animationDuration={0}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="alerts-area">
        <div style={{ color: '#661a1a', marginBottom: 4, letterSpacing: 1, fontSize: 9 }}>PRICE ALERTS</div>
        {marketData.assets
          .filter(a => Math.abs(a.change) > 0.03)
          .slice(0, 3)
          .map(a => (
            <div key={a.symbol} className={`alert-item ${Math.abs(a.change) > 0.05 ? 'alert-critical' : 'alert-warning'}`}>
              ⚠ {a.symbol} {formatPercent(a.change)} — {Math.abs(a.change) > 0.05 ? 'significant move' : 'elevated'}
            </div>
          ))
        }
      </div>
    </div>
  );
}
