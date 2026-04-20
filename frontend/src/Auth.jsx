import React, { useState } from 'react';
import { COUNTRIES } from './constants';
import './App.css';

export function SplashScreen({ onComplete }) {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="splash-screen">
      <div className="splash-content animate-fade-in-out">
        <h1 className="splash-logo">AETERNO</h1>
        <p className="splash-sub">ENTERPRISE RESOURCE PLANNING</p>
      </div>
    </div>
  );
}

export function AuthScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Controlled fields
  const [authData, setAuthData] = useState({
    username: '', password: '', first_name: '', last_name: '', email: '', company_name: '', country: 'Venezuela', phone_number: '', tax_id: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Phone validation: allow only numbers
    if (name === 'phone_number' && value !== '' && !/^[0-9+]+$/.test(value)) return;
    
    // RIF validation: allow only numbers and dash (strict instruction: "no lleva letras")
    if (name === 'tax_id' && value !== '' && !/^[0-9-]+$/.test(value)) return;

    setAuthData({ ...authData, [name]: value });
  };

  const isFormValid = () => {
    if (isLogin) return authData.username && authData.password;
    return (
      authData.username && authData.password && authData.first_name && 
      authData.last_name && authData.email && authData.company_name && 
      authData.country && authData.phone_number && authData.tax_id
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid()) return;
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const res = await fetch('http://127.0.0.1:8000/api/auth/token/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: authData.username, password: authData.password })
        });
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem('access_token', data.access);
          localStorage.setItem('refresh_token', data.refresh);
          onLoginSuccess();
        } else {
          setError(data.detail || 'Credenciales incorrectas');
        }
      } else {
        const res = await fetch('http://127.0.0.1:8000/api/auth/register/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(authData)
        });
        if (res.ok) {
          alert("¡Registro Empresarial Exitoso! Bienvenido al ecosistema AETERNO. Por favor, inicie sesión para configurar su entorno.");
          setIsLogin(true);
        } else {
          const data = await res.json();
          setError(Object.values(data).flat().join(' ') || 'Fallo en la validación del registro corporativo');
        }
      }
    } catch {
      setError('Falla de red o servidor no disponible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-panel" style={{ maxHeight: '90vh', overflowY: 'auto', scrollbarWidth: 'thin' }}>
        <div className="auth-header">
          <div className="brand-dot auth-dot"></div>
          <h2>{isLogin ? 'Acceso Corporativo' : 'Inscripción de Entidad Legal'}</h2>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '5px' }}>
            {isLogin ? 'Autenticación segura para el ecosistema AETERNO' : 'Establezca la identidad fiscal de su organización'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <>
              <div className="auth-section-label">DATOS DEL REPRESENTANTE</div>
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>NOMBRE</label>
                  <input type="text" name="first_name" value={authData.first_name} onChange={handleChange} required placeholder="Javier" autoFocus />
                </div>
                <div className="form-group">
                  <label>APELLIDO</label>
                  <input type="text" name="last_name" value={authData.last_name} onChange={handleChange} required placeholder="Pérez" />
                </div>
              </div>
              <div className="form-group">
                <label>CORREO ELECTRÓNICO EMPRESARIAL</label>
                <input type="email" name="email" value={authData.email} onChange={handleChange} required placeholder="ejemplo@corporativo.com" />
              </div>

              <div className="auth-section-label">IDENTIDAD DE LA ENTIDAD</div>
              <div className="form-group">
                <label>RAZÓN SOCIAL / NOMBRE COMERCIAL</label>
                <input type="text" name="company_name" value={authData.company_name} onChange={handleChange} required placeholder="Corporación Aeterno S.A." />
              </div>
              <div className="form-group">
                <label>RIF / IDENTIFICACIÓN FISCAL (Solo números y guión)</label>
                <input type="text" name="tax_id" value={authData.tax_id} onChange={handleChange} required placeholder="00000000-0" />
              </div>
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>PAÍS SEDE</label>
                  <select name="country" value={authData.country} onChange={handleChange} required className="custom-select">
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>TELÉFONO DE CONTACTO (Solo números)</label>
                  <input type="tel" name="phone_number" value={authData.phone_number} onChange={handleChange} required placeholder="+58 412..." />
                </div>
              </div>

              <div className="auth-section-label">CREDENCIALES DE SISTEMA</div>
            </>
          )}

          <div className="form-group">
            <label>ID DE USUARIO GLOBAL</label>
            <input type="text" name="username" value={authData.username} onChange={handleChange} required placeholder="admin_corporate" autoFocus={isLogin} />
          </div>
          <div className="form-group">
            <label>CONTRASEÑA DE ACCESO</label>
            <input type="password" name="password" value={authData.password} onChange={handleChange} required placeholder="••••••••" />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary auth-btn" disabled={loading || !isFormValid()}>
            {loading ? 'Procesando...' : (isLogin ? 'Entrar al ERP' : 'Crear Cuenta y Empresa')}
          </button>
        </form>

        <div className="auth-footer">
          <span onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? '¿Es una empresa nueva? Registrese aquí' : 'Ya tengo cuenta corporativa'}
          </span>
        </div>
      </div>
    </div>
  );
}
