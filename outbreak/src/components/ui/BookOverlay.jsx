import { useStoryStore } from '../../state/storyStore.js';

const MANUAL_PAGES = [
  {
    title: "SPOOFING PATTERNS",
    content: `Spoofing involves placing large non-bona-fide orders on one side of the order book (e.g., the bid) to create a false impression of demand, pushing prices up. 
    
These orders are algorithmically cancelled moments before execution. In the L2 Depth chart, this appears as massive, flickering walls of liquidity that never trade.

COUNTER-MEASURE: Do not liquidate into a spoofed bid. Hold aggregate position until the spoofing algorithm exhausts or is flagged.`
  },
  {
    title: "VOLATILITY CASCADE",
    content: `When structurally bound pairs (e.g. HAZE/VOLK index) decouple by >2 standard deviations, statistical arbitrage algorithms trigger auto-liquidations.

If the correlation breaks abruptly, directional exposure is no longer hedged. 

COUNTER-MEASURE: Do not attempt to leg out of one side of the pair. Hedge aggregate delta via VIX derivatives until the index corrects.`
  }
];

export default function BookOverlay() {
  const isBookActive = useStoryStore(s => s.isBookActive);
  const closeBook = useStoryStore(s => s.closeBook);

  if (!isBookActive) return null;

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 90,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(5,7,12,0.85)', backdropFilter: 'blur(4px)',
      fontFamily: '"Share Tech Mono", monospace'
    }}>
      <div style={{
        backgroundColor: '#11151c', border: '1px solid #3a4a5f',
        width: 800, height: 600, display: 'flex', boxShadow: '0 0 100px rgba(70,100,150,0.1)'
      }}>
        {/* Left Page */}
        <div style={{ flex: 1, borderRight: '1px solid #2a3a4f', padding: 40, display: 'flex', flexDirection: 'column' }}>
          <div style={{ color: '#88aadd', fontSize: 12, letterSpacing: 3, marginBottom: 20 }}>MERIDIAN APPARATUS</div>
          <h2 style={{ color: '#ffffff', fontSize: 24, margin: '0 0 20px 0', borderBottom: '1px solid #2a3a4f', paddingBottom: 10 }}>
            {MANUAL_PAGES[0].title}
          </h2>
          <div style={{ color: '#aabccc', fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
            {MANUAL_PAGES[0].content}
          </div>
        </div>

        {/* Right Page */}
        <div style={{ flex: 1, padding: 40, position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <button 
            onClick={closeBook}
            style={{
              position: 'absolute', top: 20, right: 20, background: 'transparent',
              border: '1px solid #4a9fff', color: '#4a9fff', padding: '4px 12px', cursor: 'pointer'
            }}
          >
            CLOSE MANUAL
          </button>
          
          <div style={{ color: '#88aadd', fontSize: 12, letterSpacing: 3, marginBottom: 20, marginTop: 40 }}>RISK MANAGEMENT</div>
          <h2 style={{ color: '#ffffff', fontSize: 24, margin: '0 0 20px 0', borderBottom: '1px solid #2a3a4f', paddingBottom: 10 }}>
            {MANUAL_PAGES[1].title}
          </h2>
          <div style={{ color: '#aabccc', fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
            {MANUAL_PAGES[1].content}
          </div>
        </div>
      </div>
    </div>
  );
}
