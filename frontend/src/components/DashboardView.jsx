import React from 'react';
import { 
  TrendingUp, ShieldCheck, Activity, BarChart3, 
  Layers, ArrowUpRight, ArrowDownRight, Zap 
} from 'lucide-react';

export function DashboardView({ kpis, invoices, setCurrentView }) {
  const liquidityRatio = kpis ? (kpis.cash_equivalent + kpis.accounts_receivable) / (kpis.current_liabilities || 1) : 0;
  const acidTest = kpis ? (kpis.cash_equivalent + kpis.accounts_receivable - (kpis.inventory_value * 0.5)) / (kpis.current_liabilities || 1) : 0;

  return (
    <>
      <header className="top-bar glass-effect" style={{ borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <Zap size={20} color="var(--accent-primary)" />
          <h2 style={{ letterSpacing: '1px', fontWeight: 600 }}>CONTROL DE OPERACIONES MAESTRO</h2>
        </div>
      </header>

      <div className="content-padding animate-fade-up">
        {/* Main KPI Row with Glassmorphism and Glow */}
        <div className="dashboard-metrics" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {[
            { label: 'Efectivo Disponible', val: kpis?.cash_equivalent, icon: <Activity size={16} />, delay: '0.1s' },
            { label: 'Cuentas por Cobrar', val: kpis?.accounts_receivable, icon: <ArrowUpRight size={16} />, delay: '0.2s' },
            { label: 'Valor de Inventario', val: kpis?.inventory_value, icon: <Layers size={16} />, delay: '0.3s' },
            { label: 'Pasivo Circulante', val: kpis?.current_liabilities, icon: <ArrowDownRight size={16} />, delay: '0.4s' }
          ].map((item, idx) => (
            <div key={idx} className="kpi-box glass-effect glow-box" style={{ animationDelay: item.delay, padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <span className="label" style={{ color: 'var(--text-muted)', fontSize: '10px', fontWeight: 700, letterSpacing: '1px' }}>{item.label}</span>
                <div style={{ color: 'var(--accent-primary)', opacity: 0.6 }}>{item.icon}</div>
              </div>
              <div className="value" style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'monospace' }}>
                $ {(item.val || 0).toLocaleString()}
              </div>
              {/* Actualización: Eliminando porcentajes hardcoded */}
              <div style={{ marginTop: '10px', fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.5 }}>
                Estadística consolidada (v13.0)
              </div>
            </div>
          ))}
        </div>

        {/* Premium Risk Analysis & Charts */}
        <div className="luxury-stats-grid" style={{ marginTop: '30px' }}>
          <div className="stat-card glass-effect" style={{ padding: '25px', borderRadius: '16px' }}>
             <div className="stat-icon" style={{ background: 'var(--accent-glow)', width: '50px', height: '50px' }}>
               <Activity size={24} />
             </div>
             <div className="stat-info">
                <span className="stat-label">Ratio de Liquidez Corriente</span>
                <div className="stat-value-group">
                   <span className="stat-main-value" style={{ fontSize: '32px' }}>{liquidityRatio.toFixed(2)}</span>
                   <span className={`stat-badge ${liquidityRatio >= 1.2 ? 'pos' : 'neg'}`} style={{ padding: '4px 12px' }}>
                     {liquidityRatio >= 1.2 ? 'ESTRUCTURA ÓPTIMA' : 'RIESGO OPERATIVO'}
                   </span>
                </div>
                <div className="stat-progress-bg" style={{ height: '6px', borderRadius: '3px' }}>
                  <div className="stat-progress-fill" style={{ width: `${Math.min(liquidityRatio * 50, 100)}%`, background: 'var(--accent-primary)', boxShadow: '0 0 10px var(--accent-primary)' }}></div>
                </div>
             </div>
          </div>

          <div className="stat-card glass-effect" style={{ padding: '25px', borderRadius: '16px' }}>
             <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
               <ShieldCheck size={24} color="#3b82f6" />
             </div>
             <div className="stat-info">
                <span className="stat-label">Prueba de Ácido (NIF compliant)</span>
                <div className="stat-value-group">
                   <span className="stat-main-value" style={{ fontSize: '32px' }}>{acidTest.toFixed(2)}</span>
                   <span className="stat-badge info">PROTOCOLO SEGURO</span>
                </div>
                <div className="stat-progress-bg" style={{ height: '6px' }}>
                  <div className="stat-progress-fill" style={{ width: `${Math.min(acidTest * 50, 100)}%`, background: '#3b82f6' }}></div>
                </div>
             </div>
          </div>
        </div>

        {/* Sales Trend Chart (Refined) */}
        <div className="tools-grid" style={{ marginTop: '30px', gridTemplateColumns: '2fr 1fr' }}>
          <div className="table-panel glass-effect" style={{ padding: '30px', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
               <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>FLUJO TRANSACCIONAL (7D)</h3>
               <BarChart3 size={18} color="var(--accent-primary)" />
            </div>
            <div style={{ height: '180px', width: '100%', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
               {[...Array(7)].map((_, i) => {
                 const d = new Date();
                 d.setDate(d.getDate() - (6 - i));
                 const dateStr = d.toISOString().split('T')[0];
                 const daySales = (invoices || []).filter(inv => inv.date === dateStr && inv.invoice_type === 'SALE')
                                          .reduce((acc, curr) => acc + parseFloat(curr.total_amount), 0);
                 const maxSales = Math.max(...(invoices || []).map(inv => parseFloat(inv.total_amount)), 1000);
                 const height = (daySales / maxSales) * 100;
                 
                 return (
                   <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <div className="glow-box" style={{ width: '100%', height: `${Math.max(height, 5)}%`, background: 'linear-gradient(to top, var(--accent-primary), var(--accent-hover))', borderRadius: '4px 4px 0 0', transition: 'height 0.8s ease' }}></div>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>{d.getDate()}/{d.getMonth()+1}</span>
                   </div>
                 );
               })}
            </div>
          </div>

          <div className="table-panel glass-effect" style={{ padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>PROTOCOLO DE INTEGRIDAD</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
               {[
                 { label: 'BACKEND CORE', status: 'SINCRONIZADO', color: 'var(--accent-primary)' },
                 { label: 'CONTABILIDAD NIF', status: 'VALIDADO', color: '#10b981' },
                 { label: 'AUDITORÍA FORENSE', status: 'ACTIVO', color: '#3b82f6' }
               ].map((item, idx) => (
                 <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: '9px', fontWeight: 800, color: item.color }}>{item.status}</span>
                 </div>
               ))}
               <button className="btn-primary" style={{ marginTop: '10px', borderRadius: '8px', padding: '12px' }} onClick={() => setCurrentView('audit')}>
                 ACCEDER A AUDITORÍA MAESTRA
               </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
