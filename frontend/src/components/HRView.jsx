import React, { useState } from 'react';
import { Plus, Shield, Users as UsersIcon, Edit, Trash2, Download, Briefcase, Zap, Activity, Clock } from 'lucide-react';
import { PDFService } from '../PDFService';
import { useData } from '../DataContext';

export function HRView({ 
  user, employees, roles, setShowEmployeeModal, 
  onEditEmployee, fetchData 
}) {
  const [activeTab, setActiveTab] = useState('EMPLOYEES');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const { API_URL, getHeaders, showToast, attendances } = useData();

  const [newRole, setNewRole] = useState({
    name: '', can_sell: false, can_enter_data: false,
    can_manage_inventory: false, can_view_accounting: false,
    can_manage_hr: false, can_view_reports: false
  });

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRole.name) return;
    try {
      const res = await fetch(`${API_URL}/roles/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newRole)
      });
      if (res.ok) {
        setShowRoleModal(false);
        setNewRole({ name: '', can_sell: false, can_enter_data: false, can_manage_inventory: false, can_view_accounting: false, can_manage_hr: false, can_view_reports: false });
        showToast("Rol de seguridad creado exitosamente.");
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <header className="top-bar glass-effect" style={{ borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Briefcase size={20} color="var(--accent-primary)" />
          <h2 style={{ letterSpacing: '1px', fontWeight: 600 }}>CAPITAL HUMANO & RANGOS</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto', marginRight: '20px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px' }}>
            <button 
              className={activeTab === 'EMPLOYEES' ? 'btn-primary' : 'btn-secondary'} 
              onClick={() => setActiveTab('EMPLOYEES')}
              style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'EMPLOYEES' ? 'var(--accent-primary)' : 'transparent' }}
            >
                <UsersIcon size={14} style={{marginRight: '6px'}} /> COLABORADORES
            </button>
            <button 
              className={activeTab === 'ROLES' ? 'btn-primary' : 'btn-secondary'} 
              onClick={() => setActiveTab('ROLES')}
              style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'ROLES' ? 'var(--accent-primary)' : 'transparent' }}
            >
                <Shield size={14} style={{marginRight: '6px'}} /> SEGURIDAD NIF
            </button>
            <button 
              className={activeTab === 'ATTENDANCE' ? 'btn-primary' : 'btn-secondary'} 
              onClick={() => setActiveTab('ATTENDANCE')}
              style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'ATTENDANCE' ? 'var(--accent-primary)' : 'transparent' }}
            >
                <Activity size={14} style={{marginRight: '6px'}} /> CONTROL ASISTENCIA
            </button>
        </div>

        {(user?.username === 'admin' || user?.role?.can_manage_users) && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6, borderRadius: '8px' }} onClick={() => {
              const cols = ["Nombre", "Usuario", "Rol", "Cargo", "Sueldo", "Estado"];
              const data = (employees || []).map(e => [
                `${e.first_name} ${e.last_name}`, e.username, e.role_name, e.position, 
                `$ ${parseFloat(e.base_salary).toLocaleString()}`,
                e.is_clocked_in ? 'ACTIVO' : 'AUSENTE'
              ]);
              PDFService.exportTable("Nómina y Listado de Empleados", cols, data, "Listado_RRHH.pdf");
            }}>
              <Download size={14} /> EXPORTAR
            </button>
            <button className="btn-primary" style={{ borderRadius: '8px' }} onClick={() => activeTab === 'EMPLOYEES' ? setShowEmployeeModal(true) : setShowRoleModal(true)}>
              <Plus size={16} /> {activeTab === 'EMPLOYEES' ? 'NUEVO EMPLEADO' : 'NUEVO ROL'}
            </button>
          </div>
        )}
      </header>

      <div className="content-padding animate-fade-up">
        {activeTab === 'EMPLOYEES' && (
          <>
            <div className="dashboard-metrics" style={{ marginBottom: '30px' }}>
              <div className="kpi-box glass-effect glow-box">
                <div className="label">Efectivos Totales</div>
                <div className="value">{(employees || []).length}</div>
              </div>
              <div className="kpi-box glass-effect glow-box">
                <div className="label">En Perímetro (Hoy)</div>
                <div className="value highlight">{(employees || []).filter(e => e.is_clocked_in).length}</div>
              </div>
              <div className="kpi-box glass-effect glow-box">
                <div className="label">Carga Salarial (Mensual)</div>
                <div className="value" style={{ color: 'var(--text-primary)' }}>$ {(employees || []).reduce((acc, curr) => acc + parseFloat(curr.base_salary || 0), 0).toLocaleString()}</div>
              </div>
              <div className="kpi-box glass-effect glow-box" style={{border: '1px solid rgba(255,100,100,0.2)'}}>
                <div className="label">Tardanzas (Hoy)</div>
                <div className="value" style={{ color: 'var(--accent-negative)' }}>
                    {(attendances || []).filter(a => a.is_late && a.date === new Date().toISOString().split('T')[0]).length}
                </div>
              </div>
            </div>

            <div className="table-panel glass-effect" style={{ borderRadius: '16px' }}>
              <table className="data-table">
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>PERFIL</th><th>RANGO</th><th>POSICIÓN</th><th>SALARIO</th><th>ESTADO</th><th>ACCIONES</th></tr>
                </thead>
                <tbody>
                  {(employees || []).map(e => (
                    <tr key={e.id} className={e.username === user?.username ? 'current-user-row' : ''}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                          <div style={{width: '38px', height: '38px', borderRadius: '10px', background: 'var(--bg-tertiary)', overflow: 'hidden', border: '1px solid var(--border-color)'}}>
                            {e.photo ? <img src={e.photo.startsWith('http') ? e.photo : `http://127.0.0.1:8000${e.photo}`} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <UsersIcon size={16} style={{margin: '11px', opacity: 0.2}} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '13px' }}>{e.first_name?.toUpperCase()} {e.last_name?.toUpperCase()}</div>
                            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>@{e.username} {e.username === user?.username && <span className="badge-user">ID PROPIO</span>}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-primary)' }}>{e.role_name}</td>
                      <td style={{ fontSize: '12px' }}>{e.position || 'SIN CARGO ASIGNADO'}</td>
                      <td style={{ fontWeight: 700 }}>$ {parseFloat(e.base_salary).toLocaleString()}</td>
                      <td>
                        <div className="status-cell">
                          <div className={`status-dot ${e.is_clocked_in ? 'active' : 'inactive'}`}></div>
                          <span style={{ color: e.is_clocked_in ? 'var(--accent-positive)' : 'var(--text-muted)', fontSize: '11px', fontWeight: 600 }}>{e.is_clocked_in ? 'ACTIVO' : 'DISCONECTADO'}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className="btn-secondary" 
                            onClick={() => onEditEmployee(e)}
                            style={{ padding: '6px', borderRadius: '6px' }}
                          >
                            <Edit size={12} />
                          </button>
                          {e.username !== user?.username && (
                            <button 
                              className="btn-secondary" 
                              onClick={async () => {
                                if (!confirm(`¿Desactivar a ${e.username}?`)) return;
                                try {
                                  await fetch(`${API_URL}/users/${e.id}/`, {
                                    method: 'DELETE',
                                    headers: getHeaders()
                                  });
                                  showToast("Colaborador desactivado");
                                  fetchData();
                                } catch (err) { console.error(err); }
                              }}
                              style={{ padding: '6px', borderRadius: '6px', color: 'var(--accent-negative)' }}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'ATTENDANCE' && (
          <div className="table-panel glass-effect animate-fade-up" style={{ borderRadius: '16px' }}>
            <table className="data-table">
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <th>COLABORADOR</th>
                  <th>FECHA</th>
                  <th>ENTRADA</th>
                  <th>SALIDA</th>
                  <th>HORAS</th>
                  <th>PUNTUALIDAD</th>
                </tr>
              </thead>
              <tbody>
                {(attendances || []).map(a => {
                   const emp = employees.find(e => e.id === a.user) || { username: 'Desconocido' };
                   return (
                    <tr key={a.id}>
                      <td>
                        <div style={{fontWeight: 700, fontSize: '12px'}}>{emp.first_name} {emp.last_name}</div>
                        <div style={{fontSize: '10px', color: 'var(--text-muted)'}}>@{emp.username}</div>
                      </td>
                      <td style={{fontSize: '11px'}}>{a.date}</td>
                      <td style={{fontSize: '11px'}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                          <Clock size={10} color="var(--accent-positive)" />
                          {a.clock_in ? new Date(a.clock_in).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}) : '---'}
                        </div>
                      </td>
                      <td style={{fontSize: '11px'}}>
                        <div style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                          <Clock size={10} color="var(--accent-negative)" />
                          {a.clock_out ? new Date(a.clock_out).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}) : '---'}
                        </div>
                      </td>
                      <td style={{fontWeight: 700}}>{a.computed_hours} hrs</td>
                      <td>
                        {a.is_late ? (
                          <span style={{ 
                            background: 'rgba(255,70,70,0.1)', 
                            color: '#FF4646', 
                            fontSize: '9px', 
                            padding: '4px 8px', 
                            borderRadius: '20px',
                            fontWeight: 800,
                            border: '1px solid rgba(255,70,70,0.2)'
                          }}>
                            ⚠️ TARDANZA DETECTADA
                          </span>
                        ) : (
                          <span style={{ 
                            background: 'rgba(50,255,100,0.05)', 
                            color: 'var(--accent-positive)', 
                            fontSize: '9px', 
                            padding: '4px 8px', 
                            borderRadius: '20px',
                            fontWeight: 800
                          }}>
                            PUNTUAL
                          </span>
                        )}
                      </td>
                    </tr>
                   );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'ROLES' && (
          <div className="table-panel glass-effect animate-fade-up" style={{ borderRadius: '16px' }}>
            <table className="data-table">
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>MARCA DE ACCESO</th><th>OPERACIONES</th><th>ACTIVOS</th><th>CONTABILIDAD</th><th>AUDITORÍA</th><th>RRHH</th></tr>
              </thead>
              <tbody>
                {(roles || []).map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Shield size={14} color="var(--accent-primary)" />
                        <span style={{ fontWeight: 700 }}>{r.name}</span>
                        {r.business_profile === null && <span style={{ fontSize: '9px', background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '2px 6px', borderRadius: '4px' }}>KERNEL</span>}
                      </div>
                    </td>
                    {[r.can_sell, r.can_manage_inventory, r.can_view_accounting, r.can_view_reports, r.can_manage_hr].map((perm, i) => (
                      <td key={i}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: perm ? 'var(--accent-positive)' : 'rgba(255,255,255,0.05)' }}></div>
                          <span style={{ fontSize: '10px', fontWeight: 800, color: perm ? 'var(--accent-positive)' : 'var(--text-muted)' }}>{perm ? 'SÍ' : 'NO'}</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showRoleModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-effect animate-fade-up" style={{ width: '500px' }}>
            <div className="modal-header">
              <h2 style={{ letterSpacing: '1px' }}>NUEVA MATRIZ DE SEGURIDAD</h2>
            </div>
            <form onSubmit={handleCreateRole} className="pro-form">
              <div className="form-group-full">
                <label>IDENTIFICADOR DEL ROL</label>
                <input type="text" value={newRole.name} onChange={(e) => setNewRole({...newRole, name: e.target.value})} required autoFocus placeholder="Ej. AUDITOR EXTERNO" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginTop: '20px', background: 'rgba(0,0,0,0.1)', padding: '20px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                {[
                  { key: 'can_sell', label: 'ACCESO A VENTAR Y POS' },
                  { key: 'can_manage_inventory', label: 'CONTROL DE ACTIVOS Y STOCK' },
                  { key: 'can_view_accounting', label: 'AUDITORÍA CONTABLE CENTRAL' },
                  { key: 'can_view_reports', label: 'VISUALIZACIÓN DE REPORTES NIF' },
                  { key: 'can_manage_hr', label: 'GESTIÓN DE COLABORADORES Y ROLES' }
                ].map((item) => (
                  <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '4px' }}>
                    <input type="checkbox" checked={newRole[item.key]} onChange={(e) => setNewRole({...newRole, [item.key]: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }} />
                    <span style={{ fontSize: '11px', fontWeight: 600, color: newRole[item.key] ? 'var(--text-primary)' : 'var(--text-muted)' }}>{item.label}</span>
                  </label>
                ))}
              </div>
              <div className="modal-actions" style={{ marginTop: '30px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowRoleModal(false)}>DESCARTAR</button>
                <button type="submit" className="btn-primary">DESPLEGAR ROL</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
