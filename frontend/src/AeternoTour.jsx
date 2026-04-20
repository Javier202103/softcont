import React, { useState } from 'react';
import { ChevronRight, X, LayoutDashboard, ShoppingCart, Shield, Brain, Palette, CheckCircle2, Package, Users, Receipt, BookOpen, Briefcase, Calculator } from 'lucide-react';

export function AeternoTour({ onComplete }) {
  const [step, setStep] = useState(1);

  const tourSteps = [
    {
      id: 1,
      title: "1. El Corazón de tu Negocio",
      content: "Bienvenido a tu Dashboard Inteligente. Aquí verás en tiempo real tus ventas, tickets promedio, facturación y la salud financiera de tu empresa. Observa los gráficos de tendencia para anticiparte al mercado.",
      icon: <LayoutDashboard size={32} color="var(--accent-primary)" />,
      position: { top: '20%', left: '30%' }
    },
    {
      id: 2,
      title: "2. Terminal POS (Caja Rápida)",
      content: "Usa la Terminal POS para procesar ventas al instante. Está diseñada para ser táctil, rápida y está conectada directamente con tu inventario y contabilidad, evitando la doble digitación.",
      icon: <ShoppingCart size={32} color="var(--accent-primary)" />,
      position: { top: '25%', left: '30%' }
    },
    {
      id: 3,
      title: "3. Inventario Dinámico (FIFO)",
      content: "Gestiona tu almacén con precisión milimétrica. El sistema aplica la metodología FIFO (Primero en Entrar, Primero en Salir) automáticamente para calcular tus costos de forma exacta bajo normas NIF.",
      icon: <Package size={32} color="var(--accent-primary)" />,
      position: { top: '30%', left: '30%' }
    },
    {
      id: 4,
      title: "4. Ecosistema CRM",
      content: "Administra tu base de datos de Clientes y Proveedores. Mantén el registro de a quién le compras y a quién le vendes, facilitando futuras campañas de marketing y relaciones comerciales.",
      icon: <Users size={32} color="var(--accent-primary)" />,
      position: { top: '35%', left: '30%' }
    },
    {
      id: 5,
      title: "5. Facturación Master",
      content: "Emite comprobantes de venta, centraliza los pagos pendientes de tus clientes (Cuentas por Cobrar) y mantén el flujo de caja positivo. Todo a un clic de distancia.",
      icon: <Receipt size={32} color="var(--accent-primary)" />,
      position: { top: '40%', left: '30%' }
    },
    {
      id: 6,
      title: "6. Contabilidad Automatizada",
      content: "Olvídate de cuadrar números a mano a fin de mes. Aeterno genera automáticamente el Libro Diario y el Libro Mayor por cada transacción que realizas en la empresa.",
      icon: <BookOpen size={32} color="var(--accent-primary)" />,
      position: { top: '45%', left: '30%' }
    },
    {
      id: 7,
      title: "7. Talento Humano (RRHH)",
      content: "Controla la asistencia de tu personal con el reloj biométrico virtual de Aeterno. Configura roles, permisos de acceso y blinda la seguridad de tu sistema (RBAC).",
      icon: <Briefcase size={32} color="var(--accent-primary)" />,
      position: { top: '50%', left: '30%' }
    },
    {
      id: 8,
      title: "8. AETERNO AI (Tu Consultor)",
      content: "Aeterno cuenta con Inteligencia Artificial integrada que analiza millones de datos financieros en segundos para darte consejos estratégicos, alertas operativas y proyecciones de ventas.",
      icon: <Brain size={32} color="var(--accent-primary)" />,
      position: { top: '20%', left: '50%' }
    },
    {
      id: 9,
      title: "9. Auditoría Forense",
      content: "Protocolo de Integridad Sistémica. Tienes un registro inmutable de cada clic, edición o eliminación en el sistema. Sabrás quién hizo qué y a qué hora. Transparencia total.",
      icon: <Shield size={32} color="var(--accent-primary)" />,
      position: { top: '30%', left: '50%' }
    },
    {
      id: 10,
      title: "10. Ingeniería & Personalización",
      content: "En Configuración e Ingeniería Económica podrás analizar tu Punto de Equilibrio o imprimir tu Enciclopedia Técnica de 100 páginas que certifica cómo operas tu empresa corporativamente.",
      icon: <Calculator size={32} color="var(--accent-primary)" />,
      position: { top: '40%', left: '50%' }
    }
  ];

  const currentTourStep = tourSteps.find(s => s.id === step);

  if (!currentTourStep) return null;

  const nextStep = () => {
    if (step < tourSteps.length) setStep(step + 1);
    else onComplete();
  };

  return (
    <div className="tour-overlay animate-fade-in">
      <div className="tour-modal animate-scale-up" style={{
        position: 'fixed',
        ...currentTourStep.position,
        width: '400px',
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '30px',
        zIndex: 1000000,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: 12, borderRadius: 12 }}>
            {currentTourStep.icon}
          </div>
          <button onClick={onComplete} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, color: '#fff' }}>
          {currentTourStep.title}
        </h3>
        
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 25 }}>
          {currentTourStep.content}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {tourSteps.map(s => (
              <div 
                key={s.id} 
                style={{ 
                  width: s.id === step ? 20 : 6, 
                  height: 6, 
                  borderRadius: 3, 
                  background: s.id === step ? 'var(--accent-primary)' : 'rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease'
                }} 
              />
            ))}
          </div>
          <button className="btn-primary" onClick={nextStep} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px' }}>
            {step === tourSteps.length ? "EMPEZAR A OPERAR" : "SIGUIENTE"}
            {step === tourSteps.length ? <CheckCircle2 size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
      </div>
      
      {/* Background shadow with hole? No, simple overlay for now to avoid complexity errors */}
      <div style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        zIndex: 999999
      }} onClick={onComplete}></div>
    </div>
  );
}
