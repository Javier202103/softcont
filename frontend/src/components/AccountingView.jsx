import React, { useState, useEffect } from 'react';
import { 
  Download, ChevronLeft, Book, List, Activity, 
  FileText, PieChart, ArrowUpRight, ArrowDownRight, Zap, Search
} from 'lucide-react';
import { PDFService } from '../PDFService';
import { useData } from '../DataContext';

export function AccountingView({
  generalLedger = [],
  journalEntries = [],
  currentView,
}) {
  const [activeTab, setActiveTab] = useState(
    currentView === "journal" || currentView === "ledger"
      ? currentView
      : "ledger"
  );
  const [subsidiaryData, setSubsidiaryData] = useState(null);
  const { API_URL, getHeaders } = useData();

  useEffect(() => {
    setTimeout(() => {
      if (currentView === "journal") setActiveTab("journal");
      else if (currentView === "ledger") setActiveTab("ledger");
    }, 10);
  }, [currentView]);

  const loadSubsidiaryLedger = async (accountId) => {
    try {
      const res = await fetch(`${API_URL}/reports/subsidiary-ledger/${accountId}/`, {
        headers: getHeaders()
      });
      if (res.ok) {
        setSubsidiaryData(await res.json());
        setActiveTab('subsidiary');
      }
    } catch (err) { console.error(err); }
  };

  const calculateFinancials = () => {
    const assets = generalLedger.filter(acc => acc.type?.toLowerCase().includes('activo'))
      .reduce((sum, acc) => sum + parseFloat(acc.balance || 0), 0);
    const liabilities = generalLedger.filter(acc => acc.type?.toLowerCase().includes('pasivo'))
      .reduce((sum, acc) => sum + Math.abs(parseFloat(acc.balance || 0)), 0);
    const equityAccounts = generalLedger.filter(acc => acc.type?.toLowerCase().includes('capital') || acc.type?.toLowerCase().includes('patrimonio'));
    const equity = equityAccounts.reduce((sum, acc) => sum + Math.abs(parseFloat(acc.balance || 0)), 0);
    
    const revenues = generalLedger.filter(acc => acc.type?.toLowerCase().includes('ingreso'))
      .reduce((sum, acc) => sum + Math.abs(parseFloat(acc.balance || 0)), 0);
    const expenses = generalLedger.filter(acc => acc.type?.toLowerCase().includes('gasto') || acc.type?.toLowerCase().includes('costo'))
      .reduce((sum, acc) => sum + parseFloat(acc.balance || 0), 0);

    return { assets, liabilities, equity, revenues, expenses, netIncome: revenues - expenses };
  };

  const fin = calculateFinancials();

  const renderTabs = () => (
    <header className="top-bar glass-effect" style={{ borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
      <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px' }}>
        {[
          { id: 'ledger', label: 'LIBRO MAYOR', icon: <Book size={14}/> },
          { id: 'journal', label: 'LIBRO DIARIO', icon: <List size={14}/> },
          { id: 'trial', label: 'BALANZA NIF', icon: <Activity size={14}/> },
          { id: 'statements', label: 'ESTADOS FINANCIEROS', icon: <FileText size={14}/> }
        ].map(tab => (
          <button 
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`} 
            onClick={() => { setActiveTab(tab.id); setSubsidiaryData(null); }}
            style={{ 
              all: 'unset', cursor: 'pointer', padding: '8px 16px', borderRadius: '8px', 
              fontSize: '10px', fontWeight: 800, letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px',
              background: activeTab === tab.id ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>
      
      {activeTab === 'subsidiary' && (
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
           <span className="stat-badge info" style={{ fontSize: '9px' }}>AUXILIAR: {subsidiaryData?.account_name}</span>
        </div>
      )}
    </header>
  );

  const renderLedger = () => (
    <div className="content-padding animate-fade-up">
      <div className="dashboard-metrics" style={{ marginBottom: '25px' }}>
         <div className="kpi-box glass-effect glow-box">
            <div className="label">Total Activos</div>
            <div className="value">$ {fin.assets.toLocaleString()}</div>
         </div>
         <div className="kpi-box glass-effect glow-box">
            <div className="label">Total Pasivos</div>
            <div className="value" style={{ color: 'var(--accent-negative)' }}>$ {fin.liabilities.toLocaleString()}</div>
         </div>
         <div className="kpi-box glass-effect glow-box">
            <div className="label">Patrimonio Neto</div>
            <div className="value" style={{ color: 'var(--accent-primary)' }}>$ {(fin.assets - fin.liabilities).toLocaleString()}</div>
         </div>
      </div>

      <div className="table-panel glass-effect" style={{ borderRadius: '16px' }}>
        <table className="data-table">
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>CÓDIGO</th><th>CUENTA CONTABLE</th><th>RUBRO</th><th>CRÉDITOS</th><th>DÉBITOS</th><th>SALDO NETO</th><th>ACCIÓN</th></tr>
          </thead>
          <tbody>
            {generalLedger.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No hay cuentas configuradas en el catálogo.</td></tr>
            ) : generalLedger.map(acc => (
              <tr key={acc.account_id}>
                <td style={{ fontWeight: 800, color: 'var(--accent-primary)', fontSize: '12px' }}>{acc.code}</td>
                <td style={{ fontWeight: 600 }}>{acc.name}</td>
                <td><span style={{ fontSize: '10px', textTransform: 'uppercase', opacity: 0.6 }}>{acc.type}</span></td>
                <td>$ {parseFloat(acc.total_credit || 0).toLocaleString()}</td>
                <td>$ {parseFloat(acc.total_debit || 0).toLocaleString()}</td>
                <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>$ {parseFloat(acc.balance || 0).toLocaleString()}</td>
                <td>
                  <button className="btn-secondary" style={{fontSize: '9px', fontWeight: 800, padding: '6px 10px'}} onClick={() => loadSubsidiaryLedger(acc.account_id)}>DETALLE</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderJournal = () => (
    <div className="content-padding animate-fade-up">
      <div className="table-panel glass-effect" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>FECHA</th><th>REFERENCIA</th><th>CUENTA / DETALLE</th><th>DEBE (Db)</th><th>HABER (Cr)</th></tr>
          </thead>
          <tbody>
            {journalEntries.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>No se han detectado asientos en el Libro Diario.</td></tr>
            ) : journalEntries.map(je => (
              <React.Fragment key={je.id}>
                <tr style={{background: 'rgba(255, 255, 255, 0.02)', borderTop: '2px solid var(--border-color)'}}>
                  <td style={{fontWeight: 800, fontSize: '11px', color: 'var(--accent-primary)'}}>{je.entry_date}</td>
                  <td style={{fontWeight: 700, fontSize: '12px'}}>{je.reference}</td>
                  <td colSpan="3" style={{fontSize: '11px', color: 'var(--text-secondary)', fontStyle: 'italic'}}>{je.description}</td>
                </tr>
                {je.lines.map(line => (
                  <tr key={line.id} style={{fontSize: '12px'}}>
                    <td></td><td></td>
                    <td style={{paddingLeft: line.credit > 0 ? 30 : 15, borderLeft: line.credit > 0 ? '2px solid var(--accent-glow)' : 'none'}}>
                       <span style={{fontWeight: 600}}>{line.account_code}</span> - {line.account_name} 
                       <div style={{fontSize: '10px', color: 'var(--text-muted)'}}>{line.description}</div>
                    </td>
                    <td style={{color: 'var(--accent-positive)', fontWeight: 700}}>{line.debit > 0 ? `$ ${parseFloat(line.debit).toLocaleString()}` : ''}</td>
                    <td style={{color: 'var(--accent-negative)', fontWeight: 700}}>{line.credit > 0 ? `$ ${parseFloat(line.credit).toLocaleString()}` : ''}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderStatements = () => (
    <div className="content-padding animate-fade-up">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        <div className="stat-card glass-effect grow-box" style={{ padding: '30px', borderRadius: '18px' }}>
           <h3 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', marginBottom: '25px' }}>
             <Activity size={18} color="var(--accent-primary)" /> BALANCE DE SITUACIÓN
           </h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {[
                { label: 'ACTIVOS TOTALES', val: fin.assets, color: 'var(--accent-primary)' },
                { label: 'PASIVOS EXIGIBLES', val: fin.liabilities, color: 'var(--accent-negative)' },
                { label: 'CAPITAL CONTINUADO', val: fin.assets - fin.liabilities, color: 'var(--accent-positive)' }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                   <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>{item.label}</span>
                   <span style={{ fontSize: '16px', fontWeight: 800, color: item.color }}>$ {item.val.toLocaleString()}</span>
                </div>
              ))}
           </div>
        </div>

        <div className="stat-card glass-effect grow-box" style={{ padding: '30px', borderRadius: '18px' }}>
           <h3 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', marginBottom: '25px' }}>
             <PieChart size={18} color="var(--accent-primary)" /> ESTADO DE RESULTADOS
           </h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {[
                { label: 'INGRESOS OPERATIVOS', val: fin.revenues, color: 'var(--accent-positive)' },
                { label: 'COSTOS Y GASTOS', val: fin.expenses, color: 'var(--accent-negative)' },
                { label: 'UTILIDAD NETA NIF', val: fin.netIncome, color: fin.netIncome >= 0 ? 'var(--accent-primary)' : 'var(--accent-negative)' }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                   <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>{item.label}</span>
                   <span style={{ fontSize: '16px', fontWeight: 800, color: item.color }}>$ {item.val.toLocaleString()}</span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );

  const renderSubsidiary = () => {
    if (!subsidiaryData) return null;
    return (
      <div className="content-padding animate-fade-up">
        <div className="table-panel glass-effect" style={{ borderRadius: '16px' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <h3 style={{ fontSize: '14px', fontWeight: 700 }}>AUXILIAR: {subsidiaryData.account_code} - {subsidiaryData.account_name}</h3>
             <button className="btn-secondary" onClick={() => setActiveTab('ledger')}>CERRAR AUXILIAR</button>
          </div>
          <table className="data-table">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>FECHA</th><th>REF</th><th>DETALLE TRANSACCIONAL</th><th>DEBE</th><th>HABER</th><th>SALDO PROGRESIVO</th></tr>
            </thead>
            <tbody>
              {subsidiaryData.transactions.map((t, i) => (
                <tr key={i}>
                  <td style={{ fontSize: '11px' }}>{t.date}</td>
                  <td style={{ fontWeight: 700 }}>{t.reference}</td>
                  <td>{t.description}</td>
                  <td style={{color: 'var(--accent-positive)'}}>{t.debit > 0 ? `$ ${parseFloat(t.debit).toLocaleString()}` : '-'}</td>
                  <td style={{color: 'var(--accent-negative)'}}>{t.credit > 0 ? `$ ${parseFloat(t.credit).toLocaleString()}` : '-'}</td>
                  <td style={{fontWeight: 800, color: 'var(--accent-primary)'}}>$ {parseFloat(t.running_balance).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderTabs()}
      {activeTab === 'subsidiary' ? renderSubsidiary() : (
        <>
          {activeTab === 'ledger' && renderLedger()}
          {activeTab === 'journal' && renderJournal()}
          {activeTab === 'statements' && renderStatements()}
          {activeTab === 'trial' && (
            <div className="content-padding animate-fade-up">
              <div className="table-panel glass-effect" style={{ borderRadius: '16px' }}>
                  <table className="data-table">
                    <thead><tr style={{ background: 'rgba(255,255,255,0.02)' }}><th>IDENTIFICADOR CUENTA</th><th>DÉBITOS (TOTAL)</th><th>CRÉDITOS (TOTAL)</th><th>BALANZA NETA</th></tr></thead>
                    <tbody>
                      {generalLedger.map(acc => (
                        <tr key={acc.account_id}>
                          <td style={{ fontWeight: 700 }}>{acc.code} - {acc.name}</td>
                          <td style={{ color: 'var(--accent-positive)' }}>$ {parseFloat(acc.total_debit || 0).toLocaleString()}</td>
                          <td style={{ color: 'var(--accent-negative)' }}>$ {parseFloat(acc.total_credit || 0).toLocaleString()}</td>
                          <td style={{fontWeight: 800, background: 'rgba(255,255,255,0.01)'}}>$ {parseFloat(acc.balance || 0).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
