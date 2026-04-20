import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useData } from '../../DataContext';

export function OverrideModal({ isOpen, onClose, onGrant }) {
  const { API_URL, getHeaders, showToast } = useData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/verify-supervisor/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        onGrant();
        onClose();
        setUsername(''); setPassword('');
        showToast("Acceso de Supervisor Concedido", "success");
      } else {
        showToast("Credenciales de supervisión inválidas", "error");
      }
    } catch (err) { console.error(err); }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-effect animate-fade-in" style={{ width: '380px' }}>
        <div className="modal-header">
           <div style={{display:'flex', alignItems:'center', gap: '10px'}}>
              <Lock size={18} color="var(--accent-primary)" />
              <h2 style={{letterSpacing: '1px'}}>PROTOCOL OVERRIDE</h2>
           </div>
           <X onClick={onClose} style={{ cursor: 'pointer' }} />
        </div>
        <p style={{fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '20px', textAlign: 'center'}}>
          Esta acción requiere privilegios de supervisión administrativa. Por favor ingrese credenciales de nivel 4.
        </p>
        <form onSubmit={handleSubmit} className="pro-form">
          <div className="form-group-full">
            <label>USUARIO SUPERVISOR</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <div className="form-group-full">
            <label>CONTRASEÑA</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div className="modal-actions" style={{marginTop: '25px'}}>
            <button type="button" className="btn-secondary" onClick={onClose}>CANCELAR</button>
            <button type="submit" className="btn-primary" style={{width: '100%'}}>DESBLOQUEAR ACCESO</button>
          </div>
        </form>
      </div>
    </div>
  );
}
