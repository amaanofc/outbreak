import { useState } from 'react';
import PriceMonitor from '../instruments/PriceMonitor.jsx';
import CorrelationHeatmap from '../instruments/CorrelationHeatmap.jsx';
import OrderFlowScanner from '../instruments/OrderFlowScanner.jsx';

const EXHIBITS = [
  { id: 'price', label: 'L2 ORDER BOOK DEPTH', Component: PriceMonitor },
  { id: 'correlation', label: 'PEARSON CORRELATION MATRIX', Component: CorrelationHeatmap },
  { id: 'flow', label: 'MICROSTRUCTURE SCANNER', Component: OrderFlowScanner },
];

export default function DataCarousel() {
  const [index, setIndex] = useState(0);

  const handlePrev = () => setIndex(i => (i === 0 ? EXHIBITS.length - 1 : i - 1));
  const handleNext = () => setIndex(i => (i + 1) % EXHIBITS.length);

  const CurrentExhibit = EXHIBITS[index].Component;

  return (
    <div style={{
      width: '100%', height: '100%',
      backgroundColor: '#050a0f',
      border: '1px solid #2a3a4f',
      display: 'flex', flexDirection: 'column',
      fontFamily: '"Share Tech Mono", monospace',
      color: '#88aadd'
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid #2a3a4f',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#0a1525'
      }}>
        <button 
          onClick={handlePrev} 
          style={{ background: 'transparent', border: '1px solid #4a9fff', color: '#4a9fff', padding: '4px 12px', cursor: 'pointer' }}
        >
          &#9664; PREV
        </button>
        <div style={{ fontWeight: 'bold', letterSpacing: 2 }}>
          [ EXHIBIT {index + 1} / {EXHIBITS.length} - {EXHIBITS[index].label} ]
        </div>
        <button 
          onClick={handleNext} 
          style={{ background: 'transparent', border: '1px solid #4a9fff', color: '#4a9fff', padding: '4px 12px', cursor: 'pointer' }}
        >
          NEXT &#9654;
        </button>
      </div>

      {/* Exhibit Content */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex' }}>
        <CurrentExhibit />
      </div>
    </div>
  );
}
