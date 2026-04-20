import React, { useState } from 'react';
import { X, Activity } from 'lucide-react';
import { useData } from '../../DataContext';

export function InventoryTxnModal({ isOpen, onClose, product }) {
  const { API_URL, getHeaders, fetchData, showToast } = useData();
  const [newTxn, setNewTxn] = useState({
    type: 'PURCHASE', 
    entry_date: new Date().toISOString().split('T')[0], 
    quantity: '', 
    unit_cost: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { 
      product: product.id, 
      transaction_type: newTxn.type, 
      quantity: parseInt(newTxn.quantity), 
      unit_cost: parseFloat(newTxn.unit_cost) || 0, 
      total_cost: (parseInt(newTxn.quantity) || 0) * (parseFloat(newTxn.unit_cost) || 0), 
      entry_date: newTxn.entry_date 
    };

    try {
      const res = await fetch(`${API_URL}/inventory-transactions/`, { 
        method: 'POST', 
        headers: getHeaders(), 
        body: JSON.stringify(payload) 
      });
      if (res.ok) { 
        onClose(); 
        fetchData(); 
        showToast("Registro de stock actualizado"); 
      }
    } catch (err) { console.error(err); }
  };

  if (!isOpen || !product) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-effect animate-fade-up" style={{ width: '450px' }}>
        <div className="modal-header">
          <div style={{display:'flex', alignItems:'center', gap: '10px'}}>
             <Activity size={18} color="var(--accent-primary)" />
             <h2>Ajuste de Stock: {product.name}</h2>
          </div>
          <X onClick={onClose} style={{ cursor: 'pointer' }} />
        </div>
        <form onSubmit={handleSubmit} className="pro-form">
          <div className="form-row">
            <div className="form-group">
              <label>Tipo de Movimiento</label>
              <select value={newTxn.type} onChange={(e) => setNewTxn({...newTxn, type: e.target.value})}>
                <option value="PURCHASE">ENTRADA (Compra/Ajuste +)</option>
                <option value="SALE">SALIDA (Ajuste -)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Fecha Efectiva</label>
              <input type="date" value={newTxn.entry_date} onChange={(e) => setNewTxn({...newTxn, entry_date: e.target.value})} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Cantidad (Unidades)</label>
              <input type="number" value={newTxn.quantity} onChange={(e) => setNewTxn({...newTxn, quantity: e.target.value})} required min="1" />
            </div>
            <div className="form-group">
              <label>Costo Unitario ($)</label>
              <input type="number" step="0.01" value={newTxn.unit_cost} onChange={(e) => setNewTxn({...newTxn, unit_cost: e.target.value})} required />
            </div>
          </div>

          <div className="modal-actions" style={{marginTop: '20px'}}>
            <button type="button" className="btn-secondary" onClick={onClose}>CANCELAR</button>
            <button type="submit" className="btn-primary">REGISTRAR LOTE</button>
          </div>
        </form>
      </div>
    </div>
  );
}
