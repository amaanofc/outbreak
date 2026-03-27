import { useGameStore } from '../../state/gameStore.js';
import { ASSET_COLORS } from '../../utils/constants.js';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

export default function VolSurface() {
  const marketData = useGameStore(s => s.marketData);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData) return null;

  const chartData = marketData.assets.map(a => ({
    symbol: a.symbol,
    iv: a.impliedVol * 100,
    rv: a.realizedVol * 100,
    divergence: ((a.impliedVol - a.realizedVol) / a.realizedVol * 100),
  }));

  const handleClip = () => {
    const divergent = chartData.filter(d => Math.abs(d.divergence) > 30);
    addAttachment({
      type: 'vol_surface',
      title: 'Vol Surface (IV/RV)',
      data: divergent.length > 0
        ? `IV/RV divergence: ${divergent.map(d => `${d.symbol} +${d.divergence.toFixed(0)}%`).join(', ')}`
        : 'IV/RV within normal range',
    });
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#7a4088' }}>IMPLIED vs REALIZED VOLATILITY</span>
        <span style={{ fontSize: 9, color: '#1a2e3e', marginLeft: 8 }}>
          <span style={{ color: '#aa44ff' }}>■</span> IV
          {' '}
          <span style={{ color: '#4488cc' }}>■</span> RV
        </span>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={2} barCategoryGap="20%">
            <XAxis
              dataKey="symbol"
              tick={{ fill: '#2a3a4a', fontSize: 10, fontFamily: 'Share Tech Mono' }}
              axisLine={{ stroke: '#0c1c28' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#1a2e3e', fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'Vol %', angle: -90, position: 'insideLeft', fill: '#1a2e3e', fontSize: 9 }}
            />
            <Tooltip
              contentStyle={{
                background: '#0a0e18',
                border: '1px solid #1c2a3a',
                borderRadius: 4,
                fontSize: 10,
                fontFamily: 'Share Tech Mono',
                color: '#8899aa',
              }}
              formatter={(value, name) => [`${value.toFixed(1)}%`, name === 'iv' ? 'Implied Vol' : 'Realized Vol']}
            />
            <Bar dataKey="iv" fill="#aa44ff" radius={[2, 2, 0, 0]}>
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={entry.divergence > 30 ? '#ee3333' : '#aa44ff'} />
              ))}
            </Bar>
            <Bar dataKey="rv" fill="#4488cc" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="alerts-area">
        <div style={{ color: '#661a1a', marginBottom: 4, letterSpacing: 1, fontSize: 9 }}>VOL ALERTS</div>
        {chartData
          .filter(d => Math.abs(d.divergence) > 25)
          .slice(0, 3)
          .map(d => (
            <div key={d.symbol} className={`alert-item ${d.divergence > 40 ? 'alert-critical' : 'alert-warning'}`}>
              ⚠ {d.symbol} IV/RV divergence: {d.divergence > 0 ? '+' : ''}{d.divergence.toFixed(0)}% — {d.divergence > 0 ? 'vol regime inflation' : 'realized exceeding implied'}
            </div>
          ))
        }
      </div>
    </div>
  );
}
