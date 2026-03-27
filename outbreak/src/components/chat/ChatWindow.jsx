import { useEffect, useRef } from 'react';
import { useGameStore } from '../../state/gameStore.js';
import Message from './Message.jsx';
import InputArea from './InputArea.jsx';

export default function ChatWindow() {
  const messages = useGameStore(s => s.messages);
  const agentTyping = useGameStore(s => s.agentTyping);
  const typingAgent = useGameStore(s => s.typingAgent);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, agentTyping]);

  return (
    <div className="chat-main">
      <div className="chat-main-header">
        <div><span style={{ color: '#0000cc', fontWeight: 'bold' }}>TEAM</span> — Chat</div>
        <div style={{ marginLeft: 'auto', fontSize: '8px', color: '#888' }}>CRISIS MODE</div>
      </div>
      <div className="chat-messages" ref={scrollRef}>
        {messages.map(msg => (
          <Message key={msg.id} message={msg} />
        ))}
        {agentTyping && (
          <div className="typing-indicator">
            <span className="typing-agent-name">{typingAgent || 'NOVA'}</span> is analyzing<span className="typing-dots"></span>
          </div>
        )}
      </div>
      <InputArea />
    </div>
  );
}
