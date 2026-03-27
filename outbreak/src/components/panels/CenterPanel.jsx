import { useGameStore } from '../../state/gameStore.js';
import { INSTRUMENTS } from '../../utils/constants.js';
import PriceMonitor from '../instruments/PriceMonitor.jsx';
import CorrelationHeatmap from '../instruments/CorrelationHeatmap.jsx';
import OrderFlowScanner from '../instruments/OrderFlowScanner.jsx';
import VolSurface from '../instruments/VolSurface.jsx';
import NewsTerminal from '../instruments/NewsTerminal.jsx';
import AnomalyRadar from '../instruments/AnomalyRadar.jsx';
import PairsMonitor from '../instruments/PairsMonitor.jsx';

const INSTRUMENT_MAP = {
  price_monitor: PriceMonitor,
  correlation: CorrelationHeatmap,
  order_flow: OrderFlowScanner,
  vol_surface: VolSurface,
  news: NewsTerminal,
  anomaly: AnomalyRadar,
  pairs: PairsMonitor,
};

export default function CenterPanel() {
  const activeInstrument = useGameStore(s => s.activeInstrument);
  const setActiveInstrument = useGameStore(s => s.setActiveInstrument);
  const elapsedTicks = useGameStore(s => s.elapsedTicks);
  const pendingAttachments = useGameStore(s => s.pendingAttachments);

  const ActiveComponent = INSTRUMENT_MAP[activeInstrument] || PriceMonitor;

  return (
    <div className="monitor-panel monitor-center">
      <div className="panel-header panel-header-center" style={{ flexDirection: 'column', gap: 0, padding: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', width: '100%' }}>
          <div className="panel-title panel-title-center">MERIDIAN ANALYST</div>
          <div className="panel-subtitle">SCENARIO 01: THE CASCADE</div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            {pendingAttachments.length > 0 && (
              <span style={{ fontSize: 9, color: '#4a9fff' }}>
                📎 {pendingAttachments.length} clipped
              </span>
            )}
          </div>
        </div>
        <div className="tab-bar" style={{ width: '100%' }}>
          {INSTRUMENTS.map(tab => (
            <button
              key={tab.id}
              className={`tab-item ${activeInstrument === tab.id ? 'active' : ''}`}
              onClick={() => setActiveInstrument(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <ActiveComponent />
      </div>
    </div>
  );
}
