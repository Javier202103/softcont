import React from 'react';
import { Trash2, Users, Building2 } from 'lucide-react';
import { useData } from '../DataContext';

export function CRMView({ customers, suppliers, onAddThirdParty }) {
  const { API_URL, getHeaders, fetchData } = useData();

  const handleDelete = async (id, typeName, name) => {
    if (!window.confirm(`⚠️ ADVERTENCIA ⚠️\n\n¿Seguro que deseas eliminar definitivamente a "${name}" del sistema?\n\nEsta operación no se puede deshacer.`)) return;
    
    const endpoint = typeName === 'CUSTOMER' ? `${API_URL}/customers/${id}/` : `${API_URL}/suppliers/${id}/`;
    
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchData();
      } else {
        alert("No se pudo eliminar. Es posible que tenga transacciones registradas.");
      }
    } catch (e) {
      console.error(e);
    }
  };
  return (
    <>
      <header className="top-bar"><h2>Gestión de Terceros (Clientes y Proveedores)</h2></header>
      <div className="content-padding">
        <div className="tools-grid">
          <div className="table-panel animate-fade-up">
            <div className="table-panel-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3>Clientes</h3>
              <button className="btn-primary" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={() => onAddThirdParty('CUSTOMER')}>+ Nuevo</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Nombre e Identidad</th><th>Cédula/RIF</th><th>Teléfono</th><th>Acciones</th></tr></thead>
              <tbody>
                {customers.map(c => 
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Users size={16} color="var(--accent-primary)" />
                        <span style={{ fontWeight: 600 }}>{c.name}</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{c.tax_id}</td>
                    <td>{c.phone}</td>
                    <td>
                      <button 
                         onClick={() => handleDelete(c.id, 'CUSTOMER', c.name)}
                         style={{ 
                            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px', padding: '6px 8px', cursor: 'pointer', color: 'var(--accent-negative)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                         }}
                         title="Eliminar Cliente"
                      >
                         <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="table-panel animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <div className="table-panel-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3>Proveedores</h3>
              <button className="btn-primary" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={() => onAddThirdParty('SUPPLIER')}>+ Nuevo</button>
            </div>
            <table className="data-table">
              <thead><tr><th>Razón Social</th><th>RIF/NIT</th><th>Teléfono</th><th>Acciones</th></tr></thead>
              <tbody>
                {suppliers.map(s => 
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Building2 size={16} color="var(--accent-warning)" />
                        <span style={{ fontWeight: 600 }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{s.tax_id}</td>
                    <td>{s.phone}</td>
                    <td>
                      <button 
                         onClick={() => handleDelete(s.id, 'SUPPLIER', s.name)}
                         style={{ 
                            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px', padding: '6px 8px', cursor: 'pointer', color: 'var(--accent-negative)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                         }}
                         title="Eliminar Proveedor"
                      >
                         <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
