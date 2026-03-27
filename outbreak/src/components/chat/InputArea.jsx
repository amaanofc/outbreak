import { useState } from 'react';
import { useGameStore } from '../../state/gameStore.js';

export default function InputArea() {
  const [text, setText] = useState('');
  const sendMessage = useGameStore(s => s.sendMessage);
  const pendingAttachments = useGameStore(s => s.pendingAttachments);
  const removeAttachment = useGameStore(s => s.removeAttachment);
  const agentTyping = useGameStore(s => s.agentTyping);

  const handleSend = () => {
    if (agentTyping) return;
    if (!text.trim() && pendingAttachments.length === 0) return;
    sendMessage(text);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input-area">
      {pendingAttachments.length > 0 && (
        <div className="pending-clips">
          {pendingAttachments.map((clip, i) => (
            <div key={i} className="pending-clip">
              <span>📎 {clip.title}</span>
              <span
                className="pending-clip-remove"
                onClick={() => removeAttachment(i)}
              >
                ×
              </span>
            </div>
          ))}
          <div
            className="pending-clip"
            style={{ color: '#888', background: 'transparent', border: '1px dashed #aaa' }}
            onClick={() => {/* Could open instrument picker */}}
          >
            ＋ clip
          </div>
        </div>
      )}
      <div className="chat-input-row">
        <input
          className="chat-input"
          type="text"
          placeholder="Analyze the attack..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={agentTyping}
          id="chat-input"
        />
        <button
          className="send-button"
          onClick={handleSend}
          disabled={agentTyping || (!text.trim() && pendingAttachments.length === 0)}
          id="send-button"
        >
          SEND
        </button>
      </div>
    </div>
  );
}
