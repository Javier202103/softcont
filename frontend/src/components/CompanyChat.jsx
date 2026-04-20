import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Users, Shield, AlertTriangle, Hash, Globe, ChevronDown, Trash2 } from 'lucide-react';
import { useData } from '../DataContext';

export function CompanyChat() {
  const { chatMessages, roles, user, employees, fetchData, API_URL, getHeaders } = useData();
  const [newMessage, setNewMessage] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [showChannelPanel, setShowChannelPanel] = useState(true);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const res = await fetch(`${API_URL}/chat-messages/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          content: newMessage,
          target_role: targetRole || null
        })
      });
      if (res.ok) {
        setNewMessage('');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('¿Eliminar permanentemente este mensaje?')) return;
    try {
      const res = await fetch(`${API_URL}/chat-messages/${id}/`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) { console.error('Error deleting msg', err); }
  };

  const filteredMessages = chatMessages.filter(msg => {
    if (filterRole === 'ALL') return true;
    if (filterRole === 'GLOBAL') return !msg.target_role;
    if (filterRole === 'ALERTS') return msg.is_system_alert;
    return msg.target_role_name === filterRole;
  });

  const channelCounts = {
    ALL: chatMessages.length,
    GLOBAL: chatMessages.filter(m => !m.target_role).length,
    ALERTS: chatMessages.filter(m => m.is_system_alert).length,
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    if (!name) return '#555';
    const colors = ['#1C818C', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];
    const idx = name.charCodeAt(0) % colors.length;
    return colors[idx];
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const activeChannelLabel = filterRole === 'ALL' ? 'Todos los Canales' 
    : filterRole === 'GLOBAL' ? 'General (Toda la Empresa)'
    : filterRole === 'ALERTS' ? 'Alertas del Sistema'
    : filterRole;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 40px)', overflow: 'hidden' }}>
      
      {/* === CHANNEL SIDEBAR === */}
      <div style={{ 
        width: showChannelPanel ? '260px' : '0px', 
        minWidth: showChannelPanel ? '260px' : '0px',
        transition: 'all 0.3s ease',
        borderRight: '1px solid var(--border-color)', 
        background: 'rgba(0,0,0,0.2)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '16px' }}>CANALES</h3>
          
          {/* Default channels */}
          {[
            { id: 'ALL', label: 'Todos los Mensajes', icon: <MessageSquare size={14} />, color: 'var(--text-secondary)' },
            { id: 'GLOBAL', label: 'General (Toda la Empresa)', icon: <Globe size={14} />, color: 'var(--accent-primary)' },
            { id: 'ALERTS', label: 'Alertas del Sistema', icon: <AlertTriangle size={14} />, color: 'var(--accent-warning)' },
          ].map(ch => (
            <button
              key={ch.id}
              onClick={() => setFilterRole(ch.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                padding: '10px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                background: filterRole === ch.id ? 'rgba(28, 129, 140, 0.15)' : 'transparent',
                color: filterRole === ch.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontSize: '13px', fontWeight: filterRole === ch.id ? 700 : 500,
                marginBottom: '2px', transition: 'all 0.15s ease', textAlign: 'left'
              }}
            >
              <span style={{ color: ch.color }}>{ch.icon}</span>
              <span style={{ flex: 1 }}>{ch.label}</span>
              <span style={{ 
                fontSize: '10px', background: 'rgba(255,255,255,0.06)', 
                padding: '2px 7px', borderRadius: '10px', fontWeight: 700,
                minWidth: '20px', textAlign: 'center'
              }}>{channelCounts[ch.id]}</span>
            </button>
          ))}
        </div>

        {/* Role-based channels */}
        <div style={{ padding: '16px', flex: 1, overflowY: 'auto' }}>
          <h3 style={{ fontSize: '10px', letterSpacing: '2px', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '12px' }}>POR DEPARTAMENTO</h3>
          {roles.map(r => {
            const count = chatMessages.filter(m => m.target_role_name === r.name).length;
            return (
              <button
                key={r.id}
                onClick={() => setFilterRole(r.name)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                  padding: '8px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                  background: filterRole === r.name ? 'rgba(28, 129, 140, 0.15)' : 'transparent',
                  color: filterRole === r.name ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  fontSize: '12px', fontWeight: filterRole === r.name ? 700 : 500,
                  marginBottom: '2px', transition: 'all 0.15s ease', textAlign: 'left'
                }}
              >
                <Hash size={13} style={{ opacity: 0.5 }} />
                <span style={{ flex: 1 }}>{r.name}</span>
                {count > 0 && <span style={{ fontSize: '9px', background: 'rgba(255,255,255,0.06)', padding: '2px 7px', borderRadius: '10px' }}>{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Online Users */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '10px', letterSpacing: '2px', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '10px' }}>
            EN LÍNEA — {(employees || []).filter(e => e.is_clocked_in).length}
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(employees || []).filter(e => e.is_clocked_in).slice(0, 8).map(e => (
              <div key={e.id} title={e.username} style={{
                width: '30px', height: '30px', borderRadius: '8px',
                background: getAvatarColor(e.username), display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '10px', fontWeight: 800, color: '#fff', position: 'relative'
              }}>
                {getInitials(e.username)}
                <div style={{ position: 'absolute', bottom: '-1px', right: '-1px', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-positive)', border: '2px solid var(--bg-primary)' }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === MAIN CHAT AREA === */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        
        {/* Chat Header */}
        <header style={{ 
          padding: '16px 24px', borderBottom: '1px solid var(--border-color)', 
          display: 'flex', alignItems: 'center', gap: '14px',
          background: 'rgba(0,0,0,0.15)', backdropFilter: 'blur(10px)'
        }}>
          <button onClick={() => setShowChannelPanel(!showChannelPanel)} style={{
            all: 'unset', cursor: 'pointer', padding: '6px', borderRadius: '6px',
            background: 'rgba(255,255,255,0.04)', display: 'flex'
          }}>
            <Users size={16} color="var(--text-muted)" />
          </button>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '0.5px' }}>{activeChannelLabel}</h2>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {filteredMessages.length} mensajes • Canal corporativo cifrado
            </span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              padding: '5px 12px', borderRadius: '20px', 
              background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)',
              fontSize: '10px', fontWeight: 700, color: 'var(--accent-positive)',
              display: 'flex', alignItems: 'center', gap: '5px'
            }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-positive)', animation: 'pulse 2s infinite' }} />
              EN VIVO
            </div>
          </div>
        </header>

        {/* Messages */}
        <div style={{ 
          flex: 1, overflowY: 'auto', padding: '24px', 
          display: 'flex', flexDirection: 'column', gap: '4px'
        }}>
          {filteredMessages.length === 0 ? (
            <div style={{ 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              height: '100%', color: 'var(--text-muted)', gap: '16px'
            }}>
              <MessageSquare size={48} strokeWidth={1} style={{ opacity: 0.2 }} />
              <p style={{ fontSize: '14px', fontWeight: 600 }}>No hay mensajes en este canal</p>
              <p style={{ fontSize: '12px', opacity: 0.6 }}>Inicia la conversación enviando el primer mensaje</p>
            </div>
          ) : [...filteredMessages].reverse().map((msg, idx, arr) => {
            const isOwn = msg.sender_name === user?.username;
            const isSystem = msg.is_system_alert;
            const prevMsg = arr[idx - 1];
            const sameAuthor = prevMsg && prevMsg.sender_name === msg.sender_name;
            const showAvatar = !sameAuthor;

            // System Alert Messages
            if (isSystem) {
              return (
                <div key={msg.id} style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px', 
                  padding: '12px 16px', margin: '8px 0',
                  background: 'rgba(245, 158, 11, 0.06)', 
                  border: '1px solid rgba(245, 158, 11, 0.15)',
                  borderRadius: '10px', borderLeft: '3px solid var(--accent-warning)'
                }}>
                  <AlertTriangle size={16} color="var(--accent-warning)" />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent-warning)', letterSpacing: '1px' }}>ALERTA SISTEMA</span>
                    <p style={{ fontSize: '13px', color: 'var(--text-primary)', marginTop: '2px', lineHeight: 1.5 }}>{msg.content}</p>
                  </div>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatTime(msg.created_at)}</span>
                </div>
              );
            }

            return (
              <div key={msg.id} style={{ 
                display: 'flex', gap: '12px', 
                flexDirection: isOwn ? 'row-reverse' : 'row',
                marginTop: showAvatar ? '16px' : '2px',
                paddingLeft: isOwn ? '60px' : '0',
                paddingRight: isOwn ? '0' : '60px'
              }}>
                {/* Avatar */}
                {showAvatar ? (
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    background: getAvatarColor(msg.sender_name),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', fontWeight: 800, color: '#fff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                  }}>
                    {getInitials(msg.sender_name)}
                  </div>
                ) : (
                  <div style={{ width: '36px', flexShrink: 0 }} />
                )}

                {/* Message Content */}
                <div style={{ 
                  display: 'flex', flexDirection: 'column', 
                  alignItems: isOwn ? 'flex-end' : 'flex-start',
                  gap: '3px', maxWidth: '100%', minWidth: 0
                }}>
                  {/* Sender info */}
                  {showAvatar && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: isOwn ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                        {msg.sender_name}
                      </span>
                      {msg.sender_role && (
                        <span style={{ 
                          fontSize: '9px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px',
                          background: 'rgba(28, 129, 140, 0.1)', color: 'var(--accent-primary)',
                          letterSpacing: '0.5px'
                        }}>
                          {msg.sender_role}
                        </span>
                      )}
                      {msg.target_role_name && (
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          → <Hash size={9} />{msg.target_role_name}
                        </span>
                      )}
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{formatTime(msg.created_at)}</span>
                    </div>
                  )}
                  
                  {/* Bubble */}
                  <div style={{ 
                    padding: '10px 16px', position: 'relative',
                    borderRadius: isOwn 
                      ? (showAvatar ? '16px 4px 16px 16px' : '16px 4px 16px 16px')
                      : (showAvatar ? '4px 16px 16px 16px' : '4px 16px 16px 16px'),
                    background: isOwn 
                      ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))'
                      : 'rgba(255,255,255,0.04)',
                    color: isOwn ? '#fff' : 'var(--text-primary)',
                    border: isOwn ? 'none' : '1px solid var(--border-color)',
                    fontSize: '14px', lineHeight: 1.5,
                    wordBreak: 'break-word',
                    boxShadow: isOwn ? '0 2px 12px rgba(28, 129, 140, 0.25)' : 'none'
                  }}>
                    {msg.content}
                    
                    {/* Delete Action (Admin or Sender) */}
                    {(user?.is_superuser || user?.role?.can_manage_users || isOwn) && (
                      <button 
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="msg-del-btn"
                        style={{
                          position: 'absolute', top: '-8px', right: isOwn ? 'auto' : '-8px', left: isOwn ? '-8px' : 'auto',
                          background: 'var(--bg-primary)', border: '1px solid var(--border-color)',
                          borderRadius: '50%', padding: '4px', cursor: 'pointer', color: 'var(--accent-negative)',
                          display: 'none', zIndex: 10
                        }}
                        title="Eliminar mensaje"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* === COMPOSER === */}
        <div style={{ 
          padding: '16px 24px', borderTop: '1px solid var(--border-color)',
          background: 'rgba(0,0,0,0.15)', backdropFilter: 'blur(10px)'
        }}>
          {/* Target indicator */}
          {targetRole && (
            <div style={{ 
              display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px',
              fontSize: '11px', color: 'var(--accent-primary)', fontWeight: 600
            }}>
              <Shield size={12} />
              Enviando a: {roles.find(r => String(r.id) === String(targetRole))?.name || 'Rol específico'}
              <button onClick={() => setTargetRole('')} style={{
                all: 'unset', cursor: 'pointer', fontSize: '11px', color: 'var(--text-muted)',
                marginLeft: '4px', textDecoration: 'underline'
              }}>cancelar</button>
            </div>
          )}

          <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* Channel picker */}
            <div style={{ position: 'relative' }}>
              <select 
                value={targetRole} 
                onChange={(e) => setTargetRole(e.target.value)}
                style={{ 
                  padding: '12px 14px', borderRadius: '10px', 
                  background: 'rgba(255,255,255,0.04)',
                  color: 'var(--text-secondary)', border: '1px solid var(--border-color)', 
                  fontSize: '11px', width: '140px', cursor: 'pointer',
                  appearance: 'none'
                }}
              >
                <option value="">📢 GENERAL (TODA LA EMPRESA)</option>
                {roles.map(r => <option key={r.id} value={r.id}>#{r.name.toUpperCase()}</option>)}
              </select>
              <ChevronDown size={12} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            </div>
            
            {/* Message input */}
            <input 
              ref={inputRef}
              type="text" 
              value={newMessage} 
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Escribe un mensaje corporativo..."
              style={{ 
                flex: 1, padding: '12px 20px', borderRadius: '12px', 
                background: 'rgba(255,255,255,0.04)', 
                color: 'var(--text-primary)', border: '1px solid var(--border-color)', 
                outline: 'none', fontSize: '14px',
                transition: 'border-color 0.2s, box-shadow 0.2s'
              }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent-primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(28,129,140,0.1)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border-color)'; e.target.style.boxShadow = 'none'; }}
            />
            
            {/* Send button */}
            <button 
              type="submit" 
              disabled={!newMessage.trim()}
              style={{ 
                padding: '12px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                background: newMessage.trim() ? 'var(--accent-primary)' : 'rgba(255,255,255,0.04)',
                color: newMessage.trim() ? '#fff' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', gap: '8px',
                fontSize: '13px', fontWeight: 700, letterSpacing: '0.5px',
                transition: 'all 0.2s ease',
                boxShadow: newMessage.trim() ? '0 4px 15px rgba(28, 129, 140, 0.3)' : 'none'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
