import React, { useState } from 'react';
import { Save, User, Palette, Shield, Building2, Eye, Layout, BookOpen, Download, Globe } from 'lucide-react';
import { PDFService } from './PDFService';
import { useData } from './DataContext';

export function Settings({ user, setShowTour, fetchData, API_URL, getHeaders }) {
  const { showToast } = useData();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [accentColor, setAccentColor] = useState(localStorage.getItem('accent_color') || '#1C818C');
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'es');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');
  
  // Business Profile Local State
  const [bizData, setBizData] = useState({
    legal_name: user?.business_profile_details?.legal_name || '',
    tax_id: user?.business_profile_details?.tax_id || '',
    standard_start_time: user?.business_profile_details?.standard_start_time || '08:00'
  });
  
  const handleSavePreferences = (e) => {
    e.preventDefault();
    localStorage.setItem('theme', theme);
    localStorage.setItem('accent_color', accentColor);
    localStorage.setItem('language', language);
    
    document.body.setAttribute('data-theme', theme);
    document.documentElement.style.setProperty('--accent-primary', accentColor);
    
    showToast('Preferencias globales actualizadas correctamente.');
  };
  
  const handleUpdateBusiness = async (e) => {
    e.preventDefault();
    if (!user?.business_profile) return;
    
    try {
      const res = await fetch(`${API_URL}/business-profiles/${user.business_profile}/`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(bizData)
      });
      if (res.ok) {
        showToast("Identidad Corporativa actualizada con éxito.");
        fetchData();
      } else {
        showToast("Error al actualizar datos empresariales", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error de conexión con el servidor", "error");
    }
  };

  const handleExportManual = async () => {
    try {
      setIsGenerating(true);
      setProgress('Iniciando...');
      showToast("Compilando Enciclopedia Técnica v12.4... Por favor mantenga la ventana activa.");
      
      const companyName = user?.business_profile_details?.name || 'AETERNO ENTERPRISE';
      await PDFService.exportManual(companyName, (msg) => {
        setProgress(msg);
      });
      
      showToast("Documento de 100+ páginas generado con éxito.");
    } catch (err) {
      console.error("PDF Generation Error:", err);
      showToast("Error crítico de generación: " + err.message, "error");
    } finally {
      setIsGenerating(false);
      setProgress('');
    }
  };

  return (
    <div className="content-padding animate-fade-up">
      <header className="top-bar" style={{marginBottom: '20px'}}>
        <div style={{display:'flex', alignItems:'center', gap: '10px'}}>
          <Layout size={20} color="var(--accent-primary)" />
          <h2>Configuración del Sistema</h2>
        </div>
      </header>

      <div className="tools-grid">
        {/* Identidad de la Empresa */}
        <section className="tool-card">
          <div className="card-header-pro">
            <Building2 size={18} />
            <h3>Identidad Corporativa</h3>
          </div>
          <p className="card-desc">Define los datos fiscales que aparecerán en tus facturas y reportes.</p>

          <form className="pro-form" onSubmit={handleUpdateBusiness}>
            <div className="form-group-full" style={{marginBottom: '10px'}}>
              <label style={{fontSize: '12px', display: 'block', marginBottom: '4px'}}>Razón Social</label>
              <input 
                type="text" 
                className="form-control" 
                value={bizData.legal_name} 
                onChange={(e) => setBizData({...bizData, legal_name: e.target.value})} 
              />
            </div>
            <div className="form-group-full" style={{marginBottom: '10px'}}>
              <label style={{fontSize: '12px', display: 'block', marginBottom: '4px'}}>R.I.F. / Tax ID</label>
              <input 
                type="text" 
                className="form-control" 
                value={bizData.tax_id} 
                onChange={(e) => setBizData({...bizData, tax_id: e.target.value})} 
              />
            </div>
            <div className="form-group-full" style={{marginBottom: '15px'}}>
              <label style={{fontSize: '12px', display: 'block', marginBottom: '4px', color: 'var(--accent-primary)', fontWeight: 'bold'}}>
                Hora de Entrada (Control Asistencia)
              </label>
              <input 
                type="time" 
                className="form-control" 
                value={bizData.standard_start_time} 
                onChange={(e) => setBizData({...bizData, standard_start_time: e.target.value})} 
                style={{border: '1px solid var(--accent-primary)'}}
              />
              <p style={{fontSize: '10px', color: 'var(--text-muted)', marginTop: '5px'}}>
                * Se otorgarán 10 minutos de gracia automáticos sobre esta hora.
              </p>
            </div>
            <button type="submit" className="btn-primary pro-btn-wide" style={{marginTop: '10px'}}>
              <Save size={16} /> GUARDAR CAMBIOS CORPORATIVOS
            </button>
          </form>
        </section>

        {/* Idioma del Sistema (RESTORING THIS) */}
        <section className="tool-card">
          <div className="card-header-pro">
            <Globe size={18} />
            <h3>Idioma y Asistencia</h3>
          </div>
          <p className="card-desc">Personaliza la localización del sistema o vuelve a realizar el Tour Interactivo.</p>
          <div style={{marginBottom: '15px'}}>
            <label style={{fontSize: '12px', display: 'block', marginBottom: '4px'}}>Idioma de Interfaz</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="form-control">
              <option value="es">Español (Latinoamérica)</option>
              <option value="en">English (International)</option>
              <option value="pt">Português (Brasil)</option>
            </select>
          </div>
          <div style={{display: 'flex', gap: '10px'}}>
             <button className="btn-secondary pro-btn-wide" onClick={() => showToast("Idioma actualizado")}>
               APLICAR
             </button>
             <button className="btn-primary pro-btn-wide" onClick={() => setShowTour && setShowTour(true)}>
               VER TOUR AETERNO
             </button>
          </div>
        </section>

        {/* Estética y Apariencia */}
        <section className="tool-card">
          <div className="card-header-pro">
            <Palette size={18} />
            <h3>Estética y Apariencia</h3>
          </div>
          <form onSubmit={handleSavePreferences}>
            <div style={{marginBottom: '10px'}}>
              <label style={{fontSize: '12px', display: 'block', marginBottom: '4px'}}>Tema Visual</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className="form-control">
                <option value="dark">Aeterno Deep (Obsidiana)</option>
                <option value="light">Classic Professional (Claro)</option>
              </select>
            </div>
            <div style={{marginBottom: '15px'}}>
              <label style={{fontSize: '12px', display: 'block', marginBottom: '4px'}}>Color de Identidad</label>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="form-control" style={{height:'40px', padding: '5px'}} />
            </div>
            <button type="submit" className="btn-primary pro-btn-wide"><Save size={16} /> GUARDAR PREFERENCIAS</button>
          </form>
        </section>

        {/* Seguridad y Roles */}
        <section className="tool-card">
          <div className="card-header-pro">
            <Shield size={18} />
            <h3>Seguridad y Accesos</h3>
          </div>
          <p className="card-desc">Control RBAC de privilegios operativos y administrativos.</p>
          <div className="roles-overview" style={{marginBottom: '15px'}}>
            <div className="role-item">
               <span className="role-dot admin"></span>
               <div><strong>Admin:</strong> Control Total SaaS.</div>
            </div>
            <div className="role-item">
               <span className="role-dot user"></span>
               <div><strong>Operativo:</strong> Gestión de Campo.</div>
            </div>
          </div>
          <button className="btn-secondary pro-btn-wide" onClick={() => showToast("Módulo avanzado próximamente")}>GESTIONAR PERMISOS</button>
        </section>

        {/* Documentación Maestra (PDF EXPORT) */}
        <section className="tool-card" style={{gridColumn: 'span 2'}}>
          <div className="card-header-pro">
             <BookOpen size={18} />
             <h3>Lexipedia Técnica y Cultural Aeterno v12.4</h3>
          </div>
          <p className="card-desc">Generación de enciclopedia técnica exhaustiva de 100+ páginas bajo normativa industrial. Incluye diagramas HMI, protocolos de persistencia y manuales de operación de grado aeronáutico.</p>
          
          <div style={{ background: 'rgba(28, 129, 140, 0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(28, 129, 140, 0.1)', marginTop: '10px' }}>
             <button 
                className="btn btn-primary" 
                disabled={isGenerating}
                onClick={handleExportManual}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', padding: '15px' }}
             >
                {isGenerating ? (
                   <>
                     <span className="spinner-border spinner-border-sm"></span>
                     {progress}
                   </>
                ) : (
                   <>
                     <Download size={20} /> DESCARGAR ENCICLOPEDIA TÉCNICA MAESTRA (V12 - INDUSTRIAL 100+ PÁG.)
                   </>
                )}
             </button>
             {isGenerating && (
                <p style={{fontSize: '11px', color: '#1C818C', textAlign: 'center', marginTop: '10px', fontWeight: 'bold'}}>
                   Compilando metadatos industriales. Este proceso puede tardar hasta 45 segundos por la alta densidad del documento.
                </p>
             )}
          </div>
        </section>
      </div>
    </div>
  );
}
