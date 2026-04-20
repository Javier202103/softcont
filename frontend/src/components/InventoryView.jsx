import React from 'react';
import { Plus, Download, Search, Box, Zap, Trash2 } from 'lucide-react';
import { PDFService } from '../PDFService';
import { useData } from '../DataContext';

export function InventoryView({ 
  products, inventorySearch, setInventorySearch, 
  setShowProductModal, setSelectedProduct, setShowTxnModal 
}) {
  const { API_URL, getHeaders, fetchData } = useData();

  const filteredProducts = (products || []).filter(p => {
    const searchLower = (inventorySearch || '').toLowerCase();
    const nameMatch = (p.name || '').toLowerCase().includes(searchLower);
    const skuMatch = (p.sku || '').toLowerCase().includes(searchLower);
    return nameMatch || skuMatch;
  });

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`⚠️ ADVERTENCIA DE SEGURIDAD ⚠️\n\n¿Estás completamente seguro de que deseas ELIMINAR permanentemente el producto "${name}" del sistema?\n\nEsta acción borrará también su historial de transacciones en la base de datos y no se puede deshacer.`)) return;
    try {
      const res = await fetch(`${API_URL}/products/${id}/`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchData();
      } else {
        alert("Error al eliminar el producto. Podría estar vinculado a operaciones existentes.");
      }
    } catch(e) { console.error(e) }
  };

  return (
    <>
      <header className="top-bar glass-effect" style={{ borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Box size={20} color="var(--accent-primary)" />
          <h2 style={{ letterSpacing: '1px', fontWeight: 600 }}>GESTIÓN DE ACTIVOS & STOCK</h2>
        </div>
        
        <div style={{ display: 'flex', gap: 12, marginLeft: 'auto', alignItems: 'center' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Rastrear ítem..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              style={{ 
                padding: '10px 12px 10px 35px', borderRadius: '8px', border: '1px solid var(--border-color)', 
                background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontSize: '13px', width: '250px',
                outline: 'none', transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
            />
          </div>
          <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: '8px' }} onClick={() => {
            const cols = ["SKU", "Cód. Barras", "Nombre", "Categoría", "Tipo", "Stock", "Precio"];
            const data = filteredProducts.map(p => [
              p.sku, p.barcode || '---', p.name, p.category, p.item_type, 
              p.item_type === 'SERVICE' ? 'INF' : p.stock_quantity,
              `$ ${parseFloat(p.internal_price).toLocaleString()}`
            ]);
            PDFService.exportTable("Reporte de Inventario y Stock", cols, data, "Inventario_Aeterno.pdf");
          }}>
            <Download size={14} /> EXPORTAR
          </button>
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: '8px' }} onClick={() => setShowProductModal(true)}>
            <Plus size={16} /> REGISTRAR ÍTEM
          </button>
        </div>
      </header>

      <div className="content-padding animate-fade-up">
        <div className="table-panel glass-effect" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th>SKU / BARCODE</th><th>Nombre e Identidad</th><th>Categoría</th><th>Tipo</th><th>Existencia</th><th>Precio Base</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)', fontSize: '13px' }}>
                   No se han detectado activos bajo los criterios de búsqueda actuales.
                </td></tr>
              ) : filteredProducts.map(p => {
                const isLowStock = p.item_type === 'PRODUCT' && p.stock_quantity <= (p.min_stock_alert || 5);
                return (
                  <tr key={p.id}>
                    <td>
                       <div style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '13px' }}>{p.sku}</div>
                       {p.barcode && <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.barcode}</div>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
                           {p.image ? (
                             <img src={p.image.startsWith('http') ? p.image : `http://127.0.0.1:8000${p.image}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                           ) : (
                             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}><Box size={16} /></div>
                           )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '14px' }}>{p.name}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'uppercase' }}>{p.brand} | RESP: {p.responsible_name || 'SISTEMA'}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="stat-badge info" style={{ fontSize: '9px' }}>{p.category}</span></td>
                    <td><span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.7 }}>{p.item_type}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {p.item_type === 'SERVICE' ? (
                          <span style={{ fontSize: '16px', color: 'var(--accent-primary)' }}>∞</span>
                        ) : (
                          <>
                            <span style={{ fontWeight: 700, color: isLowStock ? 'var(--accent-negative)' : 'inherit' }}>{p.stock_quantity}</span>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>UDS.</span>
                            {isLowStock && <Zap size={10} color="var(--accent-negative)" fill="var(--accent-negative)" />}
                          </>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>$ {parseFloat(p.internal_price || 0).toLocaleString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {p.item_type === 'PRODUCT' && (
                          <button 
                            className="btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '10px', borderRadius: '6px', fontWeight: 700 }} 
                            onClick={() => { setSelectedProduct(p); setShowTxnModal(true); }}
                          >
                            TRANSACCIÓN
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          style={{ 
                            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px', padding: '6px 8px', cursor: 'pointer', color: 'var(--accent-negative)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}
                          title="Eliminar Ítem"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
