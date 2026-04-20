import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, Plus, Info, Trash2 } from 'lucide-react';

export function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const API_URL = 'http://127.0.0.1:8000/api';

  const getHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      "Content-Type": "application/json",
    }),
    []
  );

  const fetchData = useCallback(async () => {
    try {
      const [expRes, catRes] = await Promise.all([
        fetch(`${API_URL}/expenses/`, { headers: getHeaders() }),
        fetch(`${API_URL}/expense-categories/`, { headers: getHeaders() }),
      ]);
      if (expRes.ok) setExpenses(await expRes.json());
      if (catRes.ok) setCategories(await catRes.json());
    } catch (err) {
      console.error(err);
    }
  }, [getHeaders, API_URL]);

  useEffect(() => {
    setTimeout(() => fetchData(), 10);
  }, [fetchData]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());
    
    try {
      const res = await fetch(`${API_URL}/expenses/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowModal(false);
        fetchData();
      } else {
        alert('Error al registrar el gasto.');
      }
    } catch {
      console.error("Fallo de red al registrar gasto.");
    }
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  return (
    <>
      <header className="top-bar">
        <h2>Monitor de Egresos Operacionales</h2>
        <button className="btn-secondary" style={{display:'flex', alignItems:'center', gap: 6, marginLeft: 'auto', background: 'var(--accent-negative)', color: 'white', border: 'none'}} onClick={() => setShowModal(true)}>
          <Plus size={14}/> REGISTRAR GASTO
        </button>
      </header>
      
      <div className="content-padding animate-fade-up">
        <div style={{display:'flex', gap: 20, marginBottom: 20}}>
           <div className="kpi-box" style={{flex: 1, background: 'var(--accent-negative)', color: 'white', border: 'none'}}>
              <div className="label" style={{color: 'rgba(255,255,255,0.7)'}}>Total Egresos Históricos</div>
              <div className="value">$ {totalExpenses.toLocaleString()}</div>
           </div>
           <div className="kpi-box" style={{flex: 1}}>
              <div className="label">Categorías Activas</div>
              <div className="value">{categories.length}</div>
           </div>
           <div className="kpi-box" style={{flex: 2, background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <div style={{display:'flex', alignItems: 'flex-start', gap: 10}}>
                <Info size={16} color="var(--accent-primary)"/>
                <p style={{fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4}}>
                  Los gastos operativos se deducen automáticamente de tu Estado de Resultados. No impactan directamente tu flujo de caja en Cuentas por Cobrar, pero ajustan las utilidades retenidas reales del ejercicio.
                </p>
              </div>
           </div>
        </div>

        <div className="table-panel">
          <table className="data-table">
            <thead>
              <tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Monto</th></tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr><td colSpan="4" style={{textAlign:'center', padding: '40px', color: 'var(--text-secondary)'}}>No se han registrado egresos.</td></tr>
              ) : expenses.map(exp => (
                <tr key={exp.id}>
                  <td>{exp.expense_date}</td>
                  <td><span style={{background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: 4, fontSize: 10}}>{exp.category_name}</span></td>
                  <td>{exp.description}</td>
                  <td style={{color: 'var(--accent-negative)', fontWeight: 'bold'}}>- $ {parseFloat(exp.amount).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header"><h2>Notificar Egreso (Gasto)</h2></div>
            <form onSubmit={handleCreateExpense}>
              <div className="form-group-full">
                <label>Categoría del Gasto</label>
                <select name="category" required>
                  <option value="">Seleccione...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Fecha</label><input type="date" name="expense_date" required defaultValue={new Date().toISOString().split('T')[0]} /></div>
                <div className="form-group"><label>Monto USD</label><input type="number" step="0.01" name="amount" required /></div>
              </div>
              <div className="form-group-full">
                <label>Descripción / Justificación</label>
                <textarea name="description" rows="3" required></textarea>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>CANCELAR</button>
                <button type="submit" className="btn-primary" style={{background: 'var(--accent-negative)'}}>REGISTRAR SALIDA</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
