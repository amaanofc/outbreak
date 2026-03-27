import { useGameStore } from '../../state/gameStore.js';

export default function Message({ message }) {
  const { sender, text, type, timestamp, attachments } = message;

  const getTypeClass = () => {
    switch (type) {
      case 'user': return 'message-user';
      case 'agent': return 'message-agent';
      case 'system': return 'message-system';
      case 'unlock': return 'message-unlock';
      case 'news': return 'message-news';
      default: return 'message-agent';
    }
  };

  return (
    <div className={`message ${getTypeClass()}`}>
      {(type === 'agent' || type === 'user') && (
        <div className="message-sender">
          {sender} · {timestamp}
        </div>
      )}
      {attachments && attachments.length > 0 && (
        <div className="message-attachments">
          {attachments.map((a, i) => (
            <span key={i} className="attachment-chip">📎 {a.title}</span>
          ))}
        </div>
      )}
      <div className="message-bubble">{text}</div>
    </div>
  );
}
