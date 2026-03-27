import { useGameStore } from '../../state/gameStore.js';
import { AGENTS } from '../../utils/constants.js';
import ChatWindow from '../chat/ChatWindow.jsx';

export default function RightPanel() {
  return (
    <div className="monitor-panel monitor-right">
      <div className="panel-header panel-header-right" style={{ gap: 5 }}>
        <div style={{ width: 9, height: 9, background: '#cc3333', borderRadius: '50%', border: '1px solid #aa2020' }} />
        <div style={{ width: 9, height: 9, background: '#eeaa00', borderRadius: '50%', border: '1px solid #cc8800' }} />
        <div style={{ width: 9, height: 9, background: '#44aa44', borderRadius: '50%', border: '1px solid #228822' }} />
        <div style={{ fontSize: 10, color: '#444', fontWeight: 'bold', marginLeft: 4 }}>
          MERIDIAN COMMS 2.4
        </div>
      </div>

      <div className="chat-container">
        {/* Agent Sidebar */}
        <div className="chat-sidebar">
          <div className="chat-sidebar-title">TEAM</div>
          {Object.values(AGENTS).map(agent => (
            <div key={agent.name} className="agent-card">
              <div className="agent-card-row">
                <div className="agent-status-dot" style={{ background: agent.statusColor }} />
                <div>
                  <div className="agent-name" style={{ color: agent.color }}>{agent.name}</div>
                  <div className="agent-role">{agent.role}</div>
                </div>
              </div>
            </div>
          ))}

          <div style={{ borderTop: '1px solid #aeacaa', marginTop: 8, paddingTop: 6 }}>
            <div style={{ fontSize: 8, color: '#888', marginBottom: 2 }}>STATUS</div>
            <div style={{ fontSize: 8, color: '#cc2000' }}>⚠ CRISIS MODE</div>
          </div>
        </div>

        <ChatWindow />
      </div>
    </div>
  );
}
