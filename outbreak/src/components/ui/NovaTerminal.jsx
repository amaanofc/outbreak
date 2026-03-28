import { useState, useRef, useEffect } from 'react';
import { useNovaStore } from '../../state/novaStore.js';

export default function NovaTerminal() {
  const { chatHistory, isProcessing, sendChat } = useNovaStore();
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isProcessing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    sendChat(input.trim());
    setInput('');
  };

  return (
    <div style={{
      width: '100%', height: '100%',
      backgroundColor: '#050a0f',
      border: '1px solid #1a2f22',
      display: 'flex', flexDirection: 'column',
      fontFamily: '"Share Tech Mono", monospace',
      color: '#44ffaa'
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid #1a2f22',
        display: 'flex', justifyContent: 'space-between',
        backgroundColor: '#0a1511'
      }}>
        <div style={{ fontWeight: 'bold', letterSpacing: 2 }}>[ NOVA v4.2 // QUANT INTEL ]</div>
        <div style={{ color: isProcessing ? '#ffaa00' : '#44ffaa' }}>
          {isProcessing ? 'COMPUTING...' : 'ONLINE'}
        </div>
      </div>

      {/* Chat History */}
      <div style={{
        flex: 1, padding: 20, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 15
      }}>
        {chatHistory.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            textAlign: msg.role === 'user' ? 'right' : 'left'
          }}>
            <div style={{ fontSize: 10, opacity: 0.6, marginBottom: 4 }}>
              {msg.role === 'user' ? 'ANALYST' : 'NOVA'}
            </div>
            <div style={{
              padding: 12,
              backgroundColor: msg.role === 'user' ? '#112218' : 'transparent',
              border: msg.role === 'user' ? '1px solid #22442b' : '1px solid transparent',
              borderLeft: msg.role === 'nova' ? '3px solid #44ffaa' : 'none',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap'
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div style={{ alignSelf: 'flex-start', borderLeft: '3px solid #ffaa00', padding: 12 }}>
            <span style={{ opacity: 0.5 }}>...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} style={{
        padding: 15, borderTop: '1px solid #1a2f22',
        display: 'flex', gap: 10, backgroundColor: '#0a1511'
      }}>
        <div style={{ padding: '8px 0' }}>{'>'}</div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isProcessing}
          style={{
            flex: 1, backgroundColor: 'transparent',
            border: 'none', color: '#44ffaa',
            fontFamily: 'inherit', fontSize: 16, outline: 'none'
          }}
          placeholder="Ask NOVA about market microstructure, greeks, or anomalies..."
          autoFocus
        />
      </form>
    </div>
  );
}
