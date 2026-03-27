import { useGameStore } from '../../state/gameStore.js';

export default function NewsTerminal() {
  const marketData = useGameStore(s => s.marketData);
  const addAttachment = useGameStore(s => s.addAttachment);

  if (!marketData) return null;

  const news = [...marketData.publishedNews].reverse();

  const handleClip = () => {
    const recentHeadlines = news.slice(0, 3).map(n => n.headline).join('; ');
    addAttachment({
      type: 'news',
      title: 'News Feed',
      data: `Recent headlines: ${recentHeadlines}`,
    });
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'critical': return 'alert-critical';
      case 'high': return 'alert-warning';
      default: return 'alert-info';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      default: return 'ℹ️';
    }
  };

  return (
    <div className="instrument-container">
      <div className="instrument-header">
        <span style={{ fontSize: 10, color: '#666' }}>NEWS TERMINAL</span>
        <span style={{ fontSize: 9, color: '#1a2e3e', marginLeft: 8 }}>{news.length} headlines</span>
        <button className="clip-button" onClick={handleClip}>📎 clip</button>
      </div>

      <div className="chart-area" style={{ padding: 8, overflow: 'auto' }}>
        {news.length === 0 ? (
          <div style={{ color: '#2a3a4a', fontSize: 11, textAlign: 'center', padding: 20 }}>
            Monitoring news feeds...
          </div>
        ) : (
          news.map((item, i) => (
            <div
              key={i}
              style={{
                padding: '6px 8px',
                borderBottom: '1px solid rgba(255,255,255,0.03)',
                animation: i === 0 ? 'enter-up 0.3s ease-out' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ fontSize: 10, flexShrink: 0 }}>{getSeverityIcon(item.severity)}</span>
                <div style={{ flex: 1 }}>
                  <div className={getSeverityClass(item.severity)} style={{ fontSize: 11, lineHeight: 1.4 }}>
                    {item.headline}
                  </div>
                  <div style={{ fontSize: 8, color: '#1a2e3e', marginTop: 2 }}>
                    T+{Math.floor(item.tick * 0.5 / 60)}m {Math.floor(item.tick * 0.5 % 60)}s · {item.severity.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
