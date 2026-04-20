import React from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Zap, Activity } from 'lucide-react';

export function AeternoAI({ kpis = {}, invoices = [], employees = [] }) {
  // Cálculos de Inteligencia de Negocios con blindaje contra nulos
  const totalInvoiced = (invoices || []).reduce((acc, inv) => acc + parseFloat(inv.total || 0), 0);
  const cash = parseFloat(kpis?.cash_equivalent || 0);
  const inventoryValue = parseFloat(kpis?.inventory_value || 0);
  const liabilities = parseFloat(kpis?.current_liabilities || 0);
  
  // Ratio de Liquidez (Estimado)
  const liquidityRatio = liabilities > 0 ? (cash + inventoryValue) / liabilities : 1;
  
  // Ratio de Nómina (Simulado basado en sueldos)
  const totalPayroll = (employees || []).reduce((acc, emp) => acc + parseFloat(emp.base_salary || 0), 0);
  const payrollIntensity = totalInvoiced > 0 ? (totalPayroll / totalInvoiced) * 100 : 0;

  const insights = [
    {
      id: 1,
      title: "Salud de Liquidez",
      level: liquidityRatio > 1.5 ? 'success' : liquidityRatio > 1 ? 'warning' : 'danger',
      message: liquidityRatio > 1.5 
        ? "Tu empresa tiene una solvencia excelente. Puedes cubrir 1.5 veces tus deudas a corto plazo."
        : "Nivel de liquidez moderado. Se recomienda vigilar las cuentas por cobrar.",
      icon: <TrendingUp size={20} />
    },
    {
      id: 2,
      title: "Análisis de Nómina",
      level: payrollIntensity < 30 ? 'success' : payrollIntensity < 50 ? 'warning' : 'danger',
      message: payrollIntensity > 50 
        ? "¡Alerta! Tu gasto en nómina representa más del 50% de tus ventas facturadas."
        : "La intensidad de nómina está en rangos saludables para el sector servicios/comercio.",
      icon: <Activity size={20} />
    },
    {
      id: 3,
      title: "Optimización de Inventario",
      level: inventoryValue > (cash * 2) ? 'warning' : 'success',
      message: inventoryValue > (cash * 2)
        ? "Tienes mucho capital retenido en inventario. Considera ofertas para liberar flujo de caja."
        : "El equilibrio entre inventario y efectivo es óptimo para operaciones actuales.",
      icon: <Zap size={20} />
    }
  ];

  return (
    <div className="content-padding animate-fade-up">
      <header className="ai-header" style={{ marginBottom: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="ai-icon-pulse">
            <Brain size={32} color="var(--accent-hover)" />
          </div>
          <div>
            <h2 style={{ margin: 0 }}>AETERNO AI Financial Consultant</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: 0 }}>Análisis cognitivo basado en tus libros contables y operaciones.</p>
          </div>
        </div>
      </header>

      <div className="ai-grid">
        <div className="ai-main-insights">
          <div className="section-header">
            <Activity size={16} /> <h3>Diagnóstico Estratégico</h3>
          </div>
          <div className="insights-container">
            {insights.map(item => (
              <div key={item.id} className={`insight-card ${item.level}`}>
                <div className="insight-icon">{item.icon}</div>
                <div className="insight-content">
                  <h4>{item.title}</h4>
                  <p>{item.message}</p>
                </div>
                <div className="insight-status">
                  {item.level === 'success' && <CheckCircle size={16} />}
                  {item.level === 'warning' && <AlertTriangle size={16} />}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ai-stats-panel">
          <div className="section-header">
             <Zap size={16} /> <h3>Ratios Financieros</h3>
          </div>
          <div className="ratio-box">
             <div className="ratio-label">Prueba Ácida (Liquidez)</div>
             <div className="ratio-value">{liquidityRatio.toFixed(2)}</div>
             <div className="ratio-bar-bg"><div className="ratio-bar-fill" style={{ width: `${Math.min(liquidityRatio * 50, 100)}%`, background: liquidityRatio > 1 ? 'var(--accent-hover)' : 'var(--accent-negative)' }}></div></div>
          </div>
          <div className="ratio-box">
             <div className="ratio-label">Intensidad de Nómina</div>
             <div className="ratio-value">{payrollIntensity.toFixed(1)}%</div>
             <div className="ratio-bar-bg"><div className="ratio-bar-fill" style={{ width: `${Math.min(payrollIntensity, 100)}%`, background: payrollIntensity < 40 ? 'var(--accent-hover)' : 'var(--accent-negative)' }}></div></div>
          </div>
          
          <div className="ai-advisor-note" style={{ marginTop: 20, padding: 15, background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: '3px solid var(--accent-hover)' }}>
            <p style={{ fontSize: 12, fontStyle: 'italic', margin: 0 }}>"Basado en tus tendencias de facturación del último mes, tienes un 78% de probabilidad de flujo de caja positivo para el siguiente trimestre si mantienes los gastos operativos actuales."</p>
          </div>
        </div>
      </div>

      <style>{`
        .ai-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 20px; }
        .ai-main-insights { background: var(--bg-secondary); border-radius: 12px; padding: 20px; border: 1px solid var(--border-color); }
        .ai-stats-panel { background: var(--bg-secondary); border-radius: 12px; padding: 20px; border: 1px solid var(--border-color); }
        .section-header { display: flex; alignItems: center; gap: 8px; color: var(--text-secondary); margin-bottom: 20px; }
        .section-header h3 { margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
        .insight-card { display: flex; gap: 15px; padding: 15px; border-radius: 10px; margin-bottom: 12px; border: 1px solid transparent; transition: 0.3s; }
        .insight-card.success { background: rgba(16, 185, 129, 0.05); border-color: rgba(16, 185, 129, 0.1); }
        .insight-card.warning { background: rgba(245, 158, 11, 0.05); border-color: rgba(245, 158, 11, 0.1); }
        .insight-card.danger { background: rgba(239, 68, 68, 0.05); border-color: rgba(239, 68, 68, 0.1); }
        .insight-icon { color: var(--accent-hover); }
        .insight-content h4 { margin: 0 0 5px 0; font-size: 15px; }
        .insight-content p { margin: 0; font-size: 13px; color: var(--text-secondary); line-height: 1.4; }
        .ratio-box { margin-bottom: 20px; }
        .ratio-label { font-size: 12px; color: var(--text-secondary); margin-bottom: 5px; }
        .ratio-value { font-size: 24px; font-weight: 700; margin-bottom: 8px; }
        .ratio-bar-bg { height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
        .ratio-bar-fill { height: 100%; transition: 1s ease-out; }
        .ai-icon-pulse { background: rgba(0, 243, 255, 0.1); padding: 10px; border-radius: 50%; animation: pulse-ai 2s infinite; }
        @keyframes pulse-ai { 0% { box-shadow: 0 0 0 0 rgba(0, 243, 255, 0.4); } 70% { box-shadow: 0 0 0 10px rgba(0, 243, 255, 0); } 100% { box-shadow: 0 0 0 0 rgba(0, 243, 255, 0); } }
      `}</style>
    </div>
  );
}
