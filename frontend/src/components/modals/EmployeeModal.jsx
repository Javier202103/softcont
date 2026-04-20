import React from 'react';
import { X, Users as UsersIcon } from 'lucide-react';
import { useData } from '../../DataContext';

export function EmployeeModal({ isOpen, onClose, employee, roles }) {
  const { API_URL, fetchData, showToast, setLoading } = useData();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    
    const method = employee ? 'PATCH' : 'POST';
    const url = employee ? `${API_URL}/users/${employee.id}/` : `${API_URL}/users/`;

    try {
      const res = await fetch(url, { 
        method: method, 
        headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` }, 
        body: formData 
      });
      if (res.ok) { 
        onClose(); 
        showToast(employee ? "Perfil empresarial actualizado" : "Colaborador registrado exitosamente"); 
        fetchData(); 
      } else {
        const data = await res.json();
        showToast(data.error || "Ocurrió un error en el protocolo de inyección de datos", "error");
      }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-effect animate-fade-up" style={{ width: '500px' }}>
        <div className="modal-header">
          <h2>{employee ? 'Modificación de Perfil' : 'Registro de Talento Humano'}</h2>
          <X onClick={onClose} style={{ cursor: 'pointer' }} />
        </div>
        <form onSubmit={handleSubmit} className="pro-form">
          <div className="form-group-full" style={{textAlign: 'center', marginBottom: '20px'}}>
            <div className="avatar-preview-container" style={{width: '90px', height: '90px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', margin: '0 auto 12px', overflow: 'hidden', border: '2px solid var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {employee?.photo ? (
                <img src={employee.photo.startsWith('http') ? employee.photo : `http://127.0.0.1:8000${employee.photo}`} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              ) : (
                <UsersIcon size={40} style={{ opacity: 0.2 }} />
              )}
            </div>
            <input type="file" name="photo" className="form-control" style={{fontSize: '11px'}} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Nombre(s)</label>
              <input type="text" name="first_name" defaultValue={employee?.first_name} required />
            </div>
            <div className="form-group">
              <label>Apellido(s)</label>
              <input type="text" name="last_name" defaultValue={employee?.last_name} required />
            </div>
          </div>

          <div className="form-group-full">
            <label>Nivel de Acceso (Rol Corporativo) *</label>
            <select name="role" defaultValue={employee?.role?.id || employee?.role} required>
                <option value="">-- SELECCIONE UN RANGO --</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          <div className="form-group-full">
            <label>Cargo Descriptivo</label>
            <input type="text" name="position" defaultValue={employee?.position} placeholder="Ej. Gerente de Operaciones" />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Username (ID Unico)</label>
              <input type="text" name="username" defaultValue={employee?.username} required disabled={!!employee} />
            </div>
            <div className="form-group">
              <label>Asignación Salarial ($)</label>
              <input type="number" name="base_salary" defaultValue={employee?.base_salary} step="0.01" />
            </div>
          </div>

          {!employee && (
            <div className="form-group-full">
              <label>Establecer Contraseña *</label>
              <input type="password" name="password" required />
            </div>
          )}

          <div className="form-group-full" style={{
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            marginTop: '15px', 
            background: 'rgba(28, 129, 140, 0.05)', 
            padding: '12px', 
            borderRadius: '10px', 
            border: '1px solid rgba(28, 129, 140, 0.1)'
          }}>
            <input 
              type="checkbox" 
              name="is_exempt_from_lateness_alert" 
              defaultChecked={employee?.is_exempt_from_lateness_alert} 
              style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>Exento de Alertas de Tardanza</span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Desactiva notificaciones automáticas para este colaborador</span>
            </div>
          </div>

          <div className="modal-actions" style={{marginTop: '25px'}}>
            <button type="button" className="btn-secondary" onClick={onClose}>DESCARTAR</button>
            <button type="submit" className="btn-primary">{employee ? 'ACTUALIZAR PERFIL' : 'CONFIRMAR REGISTRO'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
