import React, { useState, useEffect, useCallback } from 'react';
import { Server, ShieldAlert, CheckCircle, PowerOff, ShieldCheck } from 'lucide-react';
import { useData } from '../DataContext';

export function SuperAdminView({ user }) {
  const { showToast } = useData();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = 'http://127.0.0.1:8000/api';
  const getHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      "Content-Type": "application/json",
    }),
    []
  );

  const fetchProfiles = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/business-profiles/`, {
        headers: getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      } else {
        setError(
          "Acceso Denegado. Esta área es exclusiva para Super Administradores Root."
        );
      }
    } catch {
      setError("Falla de conexión con el directorio root.");
    } finally {
      setLoading(false);
    }
  }, [getHeaders, API_URL]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const handleToggleSubscription = async (id, isBlocked) => {
    if (!window.confirm(`¿Estás seguro de que deseas ${isBlocked ? 'RESTAURAR' : 'BLOQUEAR'} el ERP para esta empresa?`)) return;
    
    try {
      const res = await fetch(`${API_URL}/business-profiles/${id}/toggle_subscription/`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        showToast("Estado de suscripción actualizado");
        fetchProfiles();
      }
    } catch {
      showToast("Error en la operación", "error");
    }
  };

  if (loading) {
    return <div style={{ padding: '50px', textAlign: 'center' }}><h2>Cargando matriz de control...</h2></div>;
  }

  if (!user?.is_superuser && !user?.is_super_admin) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <ShieldAlert size={48} color="#ef4444" style={{ margin: '0 auto 20px' }} />
        <h2>ACCESO CLASIFICADO</h2>
        <p>Solo el Propietario (Hyper-Administrador) del Sistema SaaS tiene acceso a la matriz de control de facturación.</p>
      </div>
    );
  }

  return (
    <>
      <header className="top-bar" style={{ background: 'rgba(239, 68, 68, 0.1)', borderBottom: '1px solid #ef4444' }}>
        <h2><Server size={18} style={{ marginRight: '10px' }} /> Hyper-Control SaaS</h2>
        <span style={{ fontSize: '11px', background: '#ef4444', padding: '2px 8px', borderRadius: '4px', letterSpacing: '1px' }}>MODO ROOT</span>
      </header>
      <div className="content-padding">
        {!loading && !error && (
          <div className="dashboard-metrics" style={{ marginBottom: '20px' }}>
            <div className="kpi-box" style={{ borderColor: 'var(--accent-primary)' }}>
              <div className="label">Total Inquilinos (ERP)</div>
              <div className="value">{profiles.length}</div>
            </div>
            <div className="kpi-box">
              <div className="label">Suscripciones Activas</div>
              <div className="value highlight">{profiles.filter(p => !p.is_blocked).length}</div>
            </div>
            <div className="kpi-box" style={{ borderColor: '#ef4444' }}>
              <div className="label">Empresas Suspendidas</div>
              <div className="value" style={{ color: '#ef4444' }}>{profiles.filter(p => p.is_blocked).length}</div>
            </div>
            <div className="kpi-box">
              <div className="label">MRR Estimado (Ingreso Mensual)</div>
              <div className="value" style={{ color: '#10b981' }}>
                $ {(profiles.filter(p => !p.is_blocked).length * 100).toLocaleString()} 
                <span style={{fontSize: '12px', color: 'var(--text-secondary)', marginLeft: '5px'}}>(Base $100/mes)</span>
              </div>
            </div>
          </div>
        )}

        <div className="table-panel animate-fade-up">
          <div className="table-panel-header">
            <h3>Directorio de Clientes (Instancias Onboarding)</h3>
          </div>
          {loading ? <p style={{ padding: '20px' }}>Cargando matriz...</p> : error ? <p style={{ padding: '20px', color: '#ef4444' }}>{error}</p> : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Empresa</th>
                  <th>Razón Social</th>
                  <th>País / Régimen</th>
                  <th>Estado del ERP</th>
                  <th>Acción (SaaS Billing)</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map(p => (
                  <tr key={p.id}>
                    <td style={{ opacity: 0.5 }}>#{p.id}</td>
                    <td><b>{p.legal_name}</b></td>
                    <td style={{ fontSize: '11px' }}>{p.tax_id || 'N/D'}</td>
                    <td>{p.country} ({p.local_currency})</td>
                    <td>
                      {!p.is_blocked ? (
                        <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px' }}><CheckCircle size={14} /> ONLINE</span>
                      ) : (
                        <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px' }}><PowerOff size={14} /> BLOQUEADO</span>
                      )}
                    </td>
                    <td>
                      <button 
                        className={!p.is_blocked ? 'btn-secondary' : 'btn-primary'}
                        style={{ padding: '6px 12px', fontSize: '10px', borderColor: !p.is_blocked ? '#ef4444' : '#10b981', color: !p.is_blocked ? '#ef4444' : '#fff' }}
                        onClick={() => handleToggleSubscription(p.id, p.is_blocked)}
                      >
                        {!p.is_blocked ? 'SUSPENDER SERVICIO' : 'RESTAURAR SERVICIO'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
