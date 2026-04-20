import React, { useState } from 'react';
import { X, Save, User, MapPin, CreditCard, Phone, Mail } from 'lucide-react';

export function ThirdPartyModal({ isOpen, onClose, type, onSuccess }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    tax_id: '',
    phone: '',
    email: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const API_URL = 'http://127.0.0.1:8000/api';
  const getHeaders = () => ({
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
    'Content-Type': 'application/json'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // type is 'CUSTOMER' or 'SUPPLIER'
    const endpoint = type === 'CUSTOMER' ? `${API_URL}/customers/` : `${API_URL}/suppliers/`;
    
    // Combine firstName and lastName into the 'name' field that the Backend expects
    const finalName = `${formData.firstName} ${formData.lastName}`.trim();

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          name: finalName,
          tax_id: formData.tax_id,
          phone: formData.phone,
          email: formData.email,
          address: formData.address
        })
      });
      if (res.ok) {
        onSuccess(type);
        onClose();
        setFormData({ firstName: '', lastName: '', tax_id: '', phone: '', email: '', address: '' });
      } else {
        alert("Error al intentar crear el registro.");
      }
    } catch (err) {
      console.error(err);
      alert("Falla de red.");
    } finally {
      setLoading(false);
    }
  };

  const title = type === 'CUSTOMER' ? 'Registrar Nuevo Cliente' : 'Registrar Nuevo Proveedor';
  const subTitle = type === 'CUSTOMER' ? 'Ingrese los datos personales y de facturación del cliente' : 'Ingrese los datos legales o la razón social del proveedor';

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-up" style={{ width: '550px' }}>
        <div className="modal-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>{title}</h2>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{subTitle}</p>
          </div>
          <X className="close-btn" size={20} onClick={onClose} style={{cursor: 'pointer'}} />
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="form-row" style={{ display: 'flex', gap: '16px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={12}/> {type === 'CUSTOMER' ? 'Nombres' : 'Nombre (Empresa/Persona)'} *</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required placeholder="Ej: Juan Carlos" />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={12}/> {type === 'CUSTOMER' ? 'Apellidos' : 'Apellidos (Opcional si es Razón Social)'}</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Ej: Pérez Ramos" />
            </div>
          </div>

          <div className="form-row" style={{ display: 'flex', gap: '16px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CreditCard size={12}/> Cédula de Identidad / RIF *</label>
              <input type="text" name="tax_id" value={formData.tax_id} onChange={handleChange} required placeholder="Ej: V-12345678" />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={12}/> Teléfono Móvil</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Ej: 0414-0000000" />
            </div>
          </div>

          <div className="form-group-full">
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={12}/> Dirección Exacta (Dónde Vive)</label>
            <input 
              type="text"
              name="address" 
              value={formData.address} 
              onChange={handleChange} 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              placeholder="Ej: Urb. El Centro, Calle 4, Casa #15"
            />
          </div>

          <div className="form-group-full">
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={12}/> Correo Electrónico (Opcional)</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="ejemplo@correo.com" />
          </div>

          <div className="modal-actions" style={{ marginTop: '10px' }}>
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '12px 24px', fontSize: '13px', fontWeight: 800 }}>
              <Save size={16} style={{marginRight: '8px'}} /> 
              {loading ? 'Guardando en Base de Datos...' : 'CREAR REGISTRO EXACTO'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
