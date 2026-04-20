import React, { useState, useEffect } from 'react';
import { 
  LineChart, TrendingUp, DollarSign, Calculator, RefreshCw, 
  BarChart4, ArrowLeftRight, History, Save, Trash2, Info
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export function FinancialTools({ showToast }) {
  const [activeTab, setActiveTab] = useState('loans');
  const [history, setHistory] = useState([]);
  
  // States for different tools
  const [loanData, setLoanData] = useState({ name: '', amount: '', rate: '', term: '', type: 'FRENCH' });
  const [loanSchedule, setLoanSchedule] = useState([]);
  
  const [rateData, setRateData] = useState({ nominalRate: '', fromPeriod: 'MONTHLY', toPeriod: 'ANNUAL' });
  const [rateResult, setRateResult] = useState(null);


  const [gradientData, setGradientData] = useState({ baseValue: '', gradient: '', rate: '', periods: '', type: 'ARITHMETIC' });
  const [gradientResult, setGradientResult] = useState(null);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/economic-loan-plans/`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    setTimeout(() => fetchHistory(), 10);
  }, []);

  const calculateAmortization = (e) => {
    if(e) e.preventDefault();
    const P = parseFloat(loanData.amount);
    const annualRate = parseFloat(loanData.rate) / 100;
    const n = parseInt(loanData.term);
    const type = loanData.type;

    if (!P || !annualRate || !n) return;

    let schedule = [];
    let r = annualRate / 12; // Nominal monthly for now

    if (type === 'FRENCH') {
        const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        let balance = P;
        for (let i = 1; i <= n; i++) {
            const interest = balance * r;
            const principal = monthlyPayment - interest;
            balance -= principal;
            schedule.push({ period: i, payment: monthlyPayment, interest, principal, balance: Math.max(0, balance) });
        }
    } else if (type === 'CONSTANT') {
        const principalPerPeriod = P / n;
        let balance = P;
        for (let i = 1; i <= n; i++) {
            const interest = balance * r;
            const payment = principalPerPeriod + interest;
            balance -= principalPerPeriod;
            schedule.push({ period: i, payment, interest, principal: principalPerPeriod, balance: Math.max(0, balance) });
        }
    } else if (type === 'AMERICAN') {
        let balance = P;
        const interestOnly = P * r;
        for (let i = 1; i <= n; i++) {
            const isLast = i === n;
            const principal = isLast ? P : 0;
            const payment = interestOnly + principal;
            if (isLast) balance = 0;
            schedule.push({ period: i, payment, interest: interestOnly, principal, balance });
        }
    }
    setLoanSchedule(schedule);
  };

  const saveLoanPlan = async () => {
    if (!loanData.name || loanSchedule.length === 0) {
      showToast("Calcula un plan y asígnale un nombre antes de guardar.");
      return;
    }
    
    try {
      const res = await fetch(`${API_URL}/economic-loan-plans/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: loanData.name,
          amount: loanData.amount,
          annual_rate: loanData.rate,
          term_months: loanData.term,
          amortization_type: loanData.type
        })
      });
      if (res.ok) {
        showToast("Plan de Amortización guardado en base de datos.");
        fetchHistory();
      }
    } catch (err) { console.error(err); }
  };

  const calculateRefRates = (e) => {
    e.preventDefault();
    const i_nom = parseFloat(rateData.nominalRate) / 100;
    // Nominal to Effective Annual: i_eff = (1 + i_nom/m)^m - 1
    // m is periods per year
    let m = 12; // MONTHLY
    const i_eff = Math.pow(1 + i_nom/m, m) - 1;
    setRateResult(i_eff * 100);
  };

  const calculateGradient = (e) => {
    e.preventDefault();
    const A = parseFloat(gradientData.baseValue);
    const G = parseFloat(gradientData.gradient);
    const i = parseFloat(gradientData.rate) / 100;
    const n = parseInt(gradientData.periods);
    
    if (gradientData.type === 'ARITHMETIC') {
      // P = A * [(1+i)^n - 1] / [i(1+i)^n] + (G/i) * [((1+i)^n - 1)/i - n] / (1+i)^n
      const factor = (Math.pow(1+i, n) - 1) / (i * Math.pow(1+i, n));
      const gFactor = ((Math.pow(1+i, n) - 1) / i - n) / Math.pow(1+i, n);
      const P = (A * factor) + (G / i * gFactor);
      setGradientResult(P);
    }
  };

  return (
    <div className="content-padding animate-fade-up">
      <header className="top-bar" style={{marginBottom: 20, justifyContent: 'flex-start', gap: 20}}>
        <button className={`tab-btn ${activeTab === 'loans' ? 'active' : ''}`} onClick={() => setActiveTab('loans')}>
            <Calculator size={14}/> AMORTIZACIÓN
        </button>
        <button className={`tab-btn ${activeTab === 'rates' ? 'active' : ''}`} onClick={() => setActiveTab('rates')}>
            <ArrowLeftRight size={14}/> TASAS MÁESTRAS
        </button>
        <button className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>
            <TrendingUp size={14}/> PROYECTOS & GRADIENTES
        </button>
        <button className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <History size={14}/> SEGUIMIENTO EN BASE
        </button>
      </header>

      <div className="tools-grid">
        {activeTab === 'loans' && (
          <div className="tool-card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-header-pro">
              <Calculator size={18}/>
              <h3>Simulador de Créditos Pro</h3>
            </div>
            <form onSubmit={calculateAmortization} className="pro-form" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20}}>
               <div className="form-group">
                 <label>Identificador (Base de Datos)</label>
                 <input type="text" placeholder="Ej: Préstamo Maquinaria" value={loanData.name} onChange={e => setLoanData({...loanData, name: e.target.value})} />
               </div>
               <div className="form-group">
                 <label>Capital ($)</label>
                 <input type="number" required value={loanData.amount} onChange={e => setLoanData({...loanData, amount: e.target.value})} />
               </div>
               <div className="form-group">
                 <label>Tasa Anual (%)</label>
                 <input type="number" step="0.01" required value={loanData.rate} onChange={e => setLoanData({...loanData, rate: e.target.value})} />
               </div>
               <div className="form-group">
                 <label>Plazo (Meses)</label>
                 <input type="number" required value={loanData.term} onChange={e => setLoanData({...loanData, term: e.target.value})} />
               </div>
               <div className="form-group">
                 <label>Sistema</label>
                 <select value={loanData.type} onChange={e => setLoanData({...loanData, type: e.target.value})}>
                    <option value="FRENCH">Cuota Fija (Francés)</option>
                    <option value="CONSTANT">Abono Cte (Alemán)</option>
                    <option value="AMERICAN">Solo Interés (Americano)</option>
                 </select>
               </div>
               <div className="form-group" style={{display:'flex', gap: 10, alignItems: 'flex-end'}}>
                 <button type="submit" className="btn-primary" style={{flex: 1}}>SIMULAR</button>
                 <button type="button" className="btn-secondary" onClick={saveLoanPlan}><Save size={16}/></button>
               </div>
            </form>

            {loanSchedule.length > 0 && (
              <div style={{marginTop: 30, maxHeight: 400, overflowY: 'auto'}} className="table-panel">
                 <table className="data-table">
                   <thead>
                     <tr><th>P.</th><th>Cuota</th><th>Interés</th><th>Capital</th><th>Saldo Pendiente</th></tr>
                   </thead>
                   <tbody>
                     {loanSchedule.map(s => (
                       <tr key={s.period}>
                         <td>{s.period}</td>
                         <td style={{fontWeight: 'bold'}}>$ {s.payment.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                         <td style={{color: 'var(--accent-negative)'}}>$ {s.interest.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                         <td style={{color: 'var(--accent-positive)'}}>$ {s.principal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                         <td>$ {s.balance.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rates' && (
           <div className="tool-card">
              <div className="card-header-pro">
                 <ArrowLeftRight size={18}/>
                 <h3>Equivalencia de Tasas</h3>
              </div>
              <p className="card-desc">Convierte tasas nominales a efectivas anuales (EAR) usando ingeniería económica.</p>
              <form onSubmit={calculateRefRates} className="pro-form">
                 <div className="form-group-full">
                    <label>Tasa Nominal Mensual (%)</label>
                    <input type="number" step="0.001" required value={rateData.nominalRate} onChange={e => setRateData({...rateData, nominalRate: e.target.value})} />
                 </div>
                 <button type="submit" className="btn-primary">CONVERTIR A EFECTIVA</button>
              </form>
              {rateResult && (
                <div className="result-box highlight">
                   Tasa Efectiva Anual: {rateResult.toFixed(4)} %
                </div>
              )}
           </div>
        )}

        {activeTab === 'projects' && (
          <>
            <div className="tool-card">
              <div className="card-header-pro">
                <BarChart4 size={18}/>
                <h3>Gradiente Aritmético</h3>
              </div>
              <p className="card-desc">Cálculo de series donde el pago aumenta o disminuye una cantidad fija (G) cada periodo.</p>
              <form onSubmit={calculateGradient} className="pro-form">
                 <div className="form-group-full">
                    <label>Cuota Base (A)</label>
                    <input type="number" required value={gradientData.baseValue} onChange={e => setGradientData({...gradientData, baseValue: e.target.value})} />
                 </div>
                 <div className="form-group-full">
                    <label>Incremento/Decremento (G)</label>
                    <input type="number" required value={gradientData.gradient} onChange={e => setGradientData({...gradientData, gradient: e.target.value})} />
                 </div>
                 <div className="form-group-full">
                    <label>Tasa Periódica (%)</label>
                    <input type="number" step="0.01" required value={gradientData.rate} onChange={e => setGradientData({...gradientData, rate: e.target.value})} />
                 </div>
                 <div className="form-group-full">
                    <label>Nro Periodos (n)</label>
                    <input type="number" required value={gradientData.periods} onChange={e => setGradientData({...gradientData, periods: e.target.value})} />
                 </div>
                 <button type="submit" className="btn-primary">CALCULAR VALOR PRESENTE</button>
              </form>
              {gradientResult && (
                <div className="result-box">
                   Valor Presente (P): $ {gradientResult.toLocaleString(undefined, {maximumFractionDigits: 2})}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <div className="tool-card" style={{gridColumn: '1 / -1'}}>
             <div className="card-header-pro">
                <History size={18}/>
                <h3>Historial de Simulaciones (Base de Datos)</h3>
             </div>
             <table className="data-table">
               <thead>
                 <tr><th>Nombre</th><th>Monto</th><th>Tasa</th><th>Tipo</th><th>Fecha Registro</th><th>Acción</th></tr>
               </thead>
               <tbody>
                 {history.map(h => (
                   <tr key={h.id}>
                     <td>{h.name}</td>
                     <td>$ {parseFloat(h.amount).toLocaleString()}</td>
                     <td>{h.annual_rate} %</td>
                     <td>{h.amortization_type}</td>
                     <td>{new Date(h.created_at).toLocaleDateString()}</td>
                     <td>
                        <button className="nav-link" style={{background: 'none', border: 'none', color: 'var(--accent-negative)'}} 
                          onClick={async () => {
                            await fetch(`${API_URL}/economic-loan-plans/${h.id}/`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` } });
                            fetchHistory();
                          }}>
                          <Trash2 size={14}/>
                        </button>
                     </td>
                   </tr>
                 ))}
                 {history.length === 0 && <tr><td colSpan="6" style={{textAlign: 'center', padding: 20}}>No hay planes guardados.</td></tr>}
               </tbody>
             </table>
          </div>
        )}
      </div>
    </div>
  );
}
