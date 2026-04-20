import React, { useState } from 'react';
import { 
  ChevronRight, ChevronLeft, Check, Hospital, Store, Briefcase, Globe, 
  Coins, ShieldCheck, Factory, GraduationCap, Utensils, Truck, HardHat, 
  Cpu, ShoppingBag, MapPin, Phone, User as UserIcon, Package, Plus, Trash2
} from 'lucide-react';
import { COUNTRIES } from './constants';
import './App.css';

export function OnboardingWizard({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    business_type: 'OTHER',
    currency: 'USD',
    tax_id: '',
    phone_number: user?.phone_number || '',
    country: user?.country || 'Venezuela',
    legal_address: '',
    initial_items: [], // { name: '', price: 0, type: 'PRODUCT' }
    custom_sector: ''
  });

  const isStepValid = () => {
    if (step === 1) {
      if (formData.business_type === 'OTHER') return formData.custom_sector?.trim().length > 2;
      return !!formData.business_type;
    }
    if (step === 2) return formData.tax_id && formData.country && formData.legal_address && formData.phone_number;
    if (step === 3) return true; // Items are optional
    if (step === 4) return true; // Modules summary
    return true;
  };

  const nextStep = () => {
    if (isStepValid()) setStep(s => s + 1);
  };
  const prevStep = () => setStep(s => s - 1);

  const handleAddItem = () => {
    if (formData.initial_items.length >= 5) return;
    setFormData({
      ...formData,
      initial_items: [...formData.initial_items, { name: '', price: 0, type: 'PRODUCT' }]
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // RIF validation: only numbers and dash
    if (name === 'tax_id' && value !== '' && !/^[0-9-]+$/.test(value)) return;
    // Phone logic
    if (name === 'phone_number' && value !== '' && !/^[0-9+]+$/.test(value)) return;

    setFormData({ ...formData, [name]: value });
  };

  const handleRemoveItem = (index) => {
    const newItems = [...formData.initial_items];
    newItems.splice(index, 1);
    setFormData({ ...formData, initial_items: newItems });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.initial_items];
    newItems[index][field] = value;
    setFormData({ ...formData, initial_items: newItems });
  };

  const handleFinish = async () => {
    if (!user?.business_profile) {
      alert("Error Crítico: No se encontró el perfil de negocio asociado.");
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      
      const res = await fetch(`http://127.0.0.1:8000/api/business-profiles/${user.business_profile}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          business_type: formData.business_type === 'OTHER' ? formData.custom_sector : formData.business_type,
          currency: formData.currency,
          tax_id: formData.tax_id,
          phone_number: formData.phone_number,
          country: formData.country,
          legal_address: formData.legal_address,
          onboarding_completed: true
        })
      });

      if (res.ok) {
        for (const item of formData.initial_items) {
          if (!item.name) continue;
          await fetch(`http://127.0.0.1:8000/api/products/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              name: item.name,
              internal_price: item.price || 0,
              item_type: item.type,
              sku: `INIT-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
              stock_quantity: item.type === 'PRODUCT' ? 10 : 0
            })
          });
        }
        onComplete();
      }
    } catch (err) {
      console.error(err);
      alert("Falla en la sincronización de configuración.");
    } finally {
      setLoading(false);
    }
  };

  const sectors = [
    { id: 'HOSPITAL', label: 'Salud / Clínicas', icon: <Hospital size={20} /> },
    { id: 'RETAIL', label: 'Comercio / Detal', icon: <ShoppingBag size={20} /> },
    { id: 'SERVICES', label: 'Servicios Prof.', icon: <Briefcase size={20} /> },
    { id: 'MANUFACTURING', label: 'Manufactura', icon: <Factory size={20} /> },
    { id: 'TECH', label: 'Tecnología', icon: <Cpu size={20} /> },
    { id: 'EDUCATION', label: 'Educación', icon: <GraduationCap size={20} /> },
    { id: 'RESTAURANT', label: 'Gastronomía', icon: <Utensils size={20} /> },
    { id: 'TRANSPORT', label: 'Transporte', icon: <Truck size={20} /> },
    { id: 'CONSTRUCTION', label: 'Construcción', icon: <HardHat size={20} /> },
    { id: 'OTHER', label: 'Otros Negocios', icon: <Globe size={20} /> },
  ];

  const renderStep1 = () => (
    <div className="wizard-step animate-fade-up">
      <div className="wizard-header">
        <ShieldCheck size={36} color="var(--accent-primary)" />
        <h2>Especialización de la Entidad</h2>
        <p>Aeterno optimizará sus algoritmos contables y de IA basándose en su sector operativo principal.</p>
      </div>
      <div className="sector-grid-professional">
        {sectors.map(s => (
          <div 
            key={s.id} 
            className={`sector-card-pro ${formData.business_type === s.id ? 'selected' : ''}`}
            onClick={() => setFormData({...formData, business_type: s.id})}
          >
            <div className="sector-icon-wrapper">{s.icon}</div>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {formData.business_type === 'OTHER' && (
        <div className="form-group-full animate-fade-in" style={{ marginTop: '10px' }}>
          <label>DESCRIBA SU ACTIVIDAD ECONÓMICA *</label>
          <input 
            type="text" 
            placeholder="Ejem: Galería de Arte, Consultora Legal..." 
            value={formData.custom_sector || ''}
            onChange={(e) => setFormData({...formData, custom_sector: e.target.value})}
            autoFocus
          />
        </div>
      )}

      <div className="wizard-actions-right" style={{ marginTop: '20px' }}>
        <button className="btn-primary" onClick={nextStep} style={{ width: '250px' }} disabled={!isStepValid()}>
          ESTABLECER CONFIGURACIÓN <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="wizard-step animate-fade-up">
      <div className="wizard-header">
        <MapPin size={36} color="var(--accent-primary)" />
        <h2>Identidad Legal y Fiscal</h2>
        <p>Establezca los parámetros de localización para la generación automática de facturas y declaraciones.</p>
      </div>
      <div className="wizard-form-grid">
        <div className="form-group-full">
          <label>IDENTIFICACIÓN FISCAL (RIF / NIT / TAX ID) *</label>
          <input 
            type="text" 
            name="tax_id"
            value={formData.tax_id} 
            onChange={handleChange}
            placeholder="00000000-0" 
            required
          />
        </div>
        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div className="form-group">
            <label>DIVISA BASE DE OPERACIÓN</label>
            <select value={formData.currency} onChange={(e) => setFormData({...formData, currency: e.target.value})}>
              <option value="USD">Dólares (USD)</option>
              <option value="VES">Bolívares (VES)</option>
              <option value="COP">Pesos (COP)</option>
              <option value="EUR">Euros (EUR)</option>
            </select>
          </div>
          <div className="form-group">
            <label>REGIÓN / PAÍS SEDE *</label>
            <select name="country" value={formData.country} onChange={handleChange} required className="custom-select">
              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>TELÉFONO CORPORATIVO (Solo números) *</label>
          <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="+58412..." required />
        </div>
        <div className="form-group-full">
          <label>DIRECCIÓN FISCAL REGISTRADA *</label>
          <textarea 
            name="legal_address"
            value={formData.legal_address}
            onChange={(e) => setFormData({...formData, legal_address: e.target.value})}
            placeholder="Dirección exacta para documentos legales..."
            style={{ minHeight: '80px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', color: '#fff' }}
            required
          />
        </div>
      </div>
      <div className="wizard-actions">
        <button className="btn-secondary" onClick={prevStep}><ChevronLeft size={16} /> VOLVER</button>
        <button className="btn-primary" onClick={nextStep} disabled={!isStepValid()}>CONTINUAR <ChevronRight size={16} /></button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="wizard-step animate-fade-up">
      <div className="wizard-header">
        <Package size={36} color="var(--accent-primary)" />
        <h2>Catálogo de Lanzamiento</h2>
        <p>Añada sus servicios o productos principales para que el sistema esté operativo desde el primer segundo.</p>
      </div>
      
      <div className="initial-items-list" style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
        {formData.initial_items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
            No ha añadido ítems aún. Puede saltar este paso si prefiere hacerlo luego.
          </div>
        ) : formData.initial_items.map((item, idx) => (
          <div key={idx} className="initial-item-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 40px', gap: '10px', alignItems: 'center', marginBottom: '10px', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '8px' }}>
             <input type="text" placeholder="Nombre (Ejem: Consulta Médica)" value={item.name} onChange={(e) => updateItem(idx, 'name', e.target.value)} />
             <input type="number" placeholder="Precio" value={item.price} onChange={(e) => updateItem(idx, 'price', e.target.value)} />
             <select value={item.type} onChange={(e) => updateItem(idx, 'type', e.target.value)}>
                <option value="SERVICE">Servicio</option>
                <option value="PRODUCT">Producto</option>
             </select>
             <button onClick={() => handleRemoveItem(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>

      <button className="btn-secondary" onClick={handleAddItem} style={{ width: '100%', borderStyle: 'dashed', marginBottom: '20px' }} disabled={formData.initial_items.length >= 5}>
        <Plus size={16} /> AÑADIR OTRO ÍTEM AL CATÁLOGO
      </button>

      <div className="wizard-actions">
        <button className="btn-secondary" onClick={prevStep}><ChevronLeft size={16} /> VOLVER</button>
        <button className="btn-primary" onClick={nextStep}>SIGUIENTE <ChevronRight size={16} /></button>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="wizard-step animate-fade-up">
      <div className="wizard-header" style={{ textAlign: 'center' }}>
        <div style={{ background: 'var(--accent-primary)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
           <Check size={32} color="#000" />
        </div>
        <h2>¡Ecosistema Configurado!</h2>
        <p>Estamos preparando su entorno de trabajo para un negocio de tipo <b>{formData.business_type === 'OTHER' ? formData.custom_sector : sectors.find(s => s.id === formData.business_type)?.label}</b>.</p>
      </div>
      <div className="summary-card-pro" style={{ background: 'rgba(255,255,255,0.02)', padding: '25px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', marginTop: '20px' }}>
        <h4 style={{ color: 'var(--accent-primary)', fontSize: '12px', letterSpacing: '2px', marginBottom: '15px' }}>PROTOCOLO DE DESPLIEGUE:</h4>
        <div style={{ display: 'grid', gap: '15px' }}>
           <div style={{ display: 'flex', gap: '12px' }}><Check size={16} color="var(--accent-primary)" /> <span style={{ fontSize: '13px' }}>Sincronización de libros contables automáticos ({formData.currency}).</span></div>
           <div style={{ display: 'flex', gap: '12px' }}><Check size={16} color="var(--accent-primary)" /> <span style={{ fontSize: '13px' }}>Activación de motor de IA para análisis financiero.</span></div>
           <div style={{ display: 'flex', gap: '12px' }}><Check size={16} color="var(--accent-primary)" /> <span style={{ fontSize: '13px' }}>Habilitación de terminal POS y facturero digital.</span></div>
           <div style={{ display: 'flex', gap: '12px' }}><Check size={16} color="var(--accent-primary)" /> <span style={{ fontSize: '13px' }}>Segregación de datos multitenant aplicada (AES-256).</span></div>
        </div>
      </div>
      <div className="wizard-actions" style={{ marginTop: '30px' }}>
        <button className="btn-secondary" onClick={prevStep}><ChevronLeft size={16} /> VOLVER</button>
        <button className="btn-primary" onClick={handleFinish} disabled={loading} style={{ flex: 1, padding: '15px' }}>
          {loading ? 'DESPLEGANDO ENTORNO...' : 'FINALIZAR Y COMENZAR OPERACIONES'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="wizard-overlay">
      <div className="wizard-container">
        <div className="wizard-progress-bar">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`progress-segment ${step >= s ? 'active' : ''}`}></div>
          ))}
        </div>
        <div className="wizard-step-indicator">Paso {step} de 4</div>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </div>
  );
}
