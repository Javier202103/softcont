import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("CAPA DE REDUNDANCIA AETERNO - ERROR CAPTURADO:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="splash-screen" style={{ background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="splash-content animate-fade-in" style={{ textAlign: 'center', maxWidth: '400px' }}>
            <div style={{ color: '#ef4444', marginBottom: '20px' }}>
              <ShieldAlert size={48} style={{ margin: '0 auto' }} />
            </div>
            <h2 style={{ color: '#fff', fontSize: '18px', letterSpacing: '2px', marginBottom: '10px' }}>ERROR DE INTEGRIDAD SISTÉMICA</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: '1.6' }}>
              El núcleo de Aeterno ha detectado una anomalía en un componente. Los protocolos de seguridad han aislado el fallo para proteger la base de datos.
            </p>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', marginTop: '20px', textAlign: 'left', border: '1px solid rgba(255,255,255,0.1)' }}>
               <code style={{ fontSize: '10px', color: '#888' }}>{this.state.error?.toString()}</code>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary" 
              style={{ marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
            >
              <RotateCcw size={16} /> REINICIAR PROTOCOLOS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
