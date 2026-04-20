import React from 'react';
import { Shield, User, Clock, Package, DollarSign, FileText, Trash2, Edit, Plus, Zap } from 'lucide-react';

export function AuditLog({ logs }) {
  const safeLogs = Array.isArray(logs) ? logs : [];
  
  const getActionIcon = (action) => {
    if (!action) return <Clock size={14} color="var(--text-muted)" />;
    switch (action.toUpperCase()) {
      case 'CREATE': return <Plus size={14} color="var(--accent-positive)" />;
      case 'UPDATE': return <Edit size={14} color="#3b82f6" />;
      case 'DELETE': return <Trash2 size={14} color="var(--accent-negative)" />;
      default: return <Clock size={14} color="var(--text-muted)" />;
    }
  };

  const getTableIcon = (table) => {
    if (!table) return <Shield size={14} />;
    switch (table.toLowerCase()) {
      case 'product': return <Package size={14} />;
      case 'invoice': return <FileText size={14} />;
      case 'expense': return <DollarSign size={14} />;
      case 'user': return <User size={14} />;
      default: return <Shield size={14} />;
    }
  };

  return (
    <>
      <header className="top-bar glass-effect" style={{ borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield size={20} color="var(--accent-primary)" />
          <h2 style={{ letterSpacing: '1px', fontWeight: 600 }}>PROTOCOLO DE INTEGRIDAD SISTÉMICA</h2>
        </div>
      </header>

      <div className="content-padding animate-fade-up">
        {/* Audit Status Info */}
        <div className="table-panel glass-effect glow-box" style={{ borderRadius: '16px', padding: '25px', marginBottom: '25px' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <Zap size={24} color="var(--accent-primary)" />
              <div>
                 <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>MONITOREO DE ACTIVIDAD FORENSE</h3>
                 <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Registro inmutable de transacciones, accesos y modificaciones de base de datos bajo normativa NIF-A1.
                 </p>
              </div>
           </div>
        </div>

        <div className="table-panel glass-effect" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th>TIMESTAMP</th>
                <th>OPERADOR</th>
                <th>ENTIDAD CONTROLADA</th>
                <th>ACCIÓN</th>
                <th>VECTOR ID</th>
                <th>DETALLE TÉCNICO</th>
              </tr>
            </thead>
            <tbody>
              {safeLogs.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)', fontSize: '13px' }}>
                   No se han detectado eventos en el registro de auditoría maestro.
                </td></tr>
              ) : safeLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {log.created_at ? new Date(log.created_at).toLocaleString() : '---'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar-initial" style={{ width: '28px', height: '28px', fontSize: '12px', borderRadius: '8px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)', fontWeight: 700 }}>
                         {(log.user_name?.[0] || 'S').toUpperCase()}
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>{(log.user_name || 'SISTEMA').toUpperCase()}</span>
                    </div>
                  </td>
                  <td style={{ textTransform: 'uppercase' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '12px', fontWeight: 600 }}>
                      <div style={{ color: 'var(--text-muted)' }}>{getTableIcon(log.table_name)}</div>
                      {log.table_name || 'SISTEMA'}
                    </div>
                  </td>
                  <td>
                    <div className="glass-effect" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', borderRadius: '8px', width: 'fit-content', border: '1px solid rgba(255,255,255,0.05)' }}>
                      {getActionIcon(log.action)}
                      <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.5px' }}>{(log.action || 'ACCESS').toUpperCase()}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--accent-primary)', fontWeight: 700 }}>
                    #{log.record_id || '---'}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {log.justification || 'VERIFICADO SIN OBSERVACIONES'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
