import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Boxes, Users, Calculator, Brain, Receipt, ShoppingCart, BookOpen, Download, Calendar, MessageSquare, UserCheck
} from 'lucide-react';

// Context & Resilience
import { useData } from './DataContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// Core Screens
import { SplashScreen, AuthScreen } from './Auth';
import { OnboardingWizard } from './OnboardingWizard';

// Modular Modules
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { HRView } from './components/HRView';
import { AccountingView } from './components/AccountingView';
import { CRMView } from './components/CRMView';
import { Spotlight } from './components/Spotlight';
import { ThirdPartyModal } from './components/ThirdPartyModal';
import { SuperAdminView } from './components/SuperAdminView';
import { CalendarView } from './components/CalendarView';
import { ProjectManager } from './components/ProjectManager';
import { CompanyChat } from './components/CompanyChat';

// Global Modals (Extracted)
import { ProductModal } from './components/modals/ProductModal';
import { InventoryTxnModal } from './components/modals/InventoryTxnModal';
import { EmployeeModal } from './components/modals/EmployeeModal';
import { OverrideModal } from './components/modals/OverrideModal';

// Other Modules
import { FinancialTools } from './FinancialTools';
import { AeternoAI } from './AeternoAI';
import { AuditLog } from './AuditLog';
import { AeternoTour } from './AeternoTour';
import { POS } from './POS';
import { InvoiceManager } from './InvoiceManager';
import { Settings } from './Settings';
import { Expenses } from './Expenses';

import './App.css';

function App() {
  const { 
    appState, setAppState, user, loading, apiError, toast, 
    products, employees, kpis, invoices, customers, suppliers, roles, generalLedger, auditLogs, journalEntries,
    fetchData, handleClockToggle, logout, API_URL, getHeaders
  } = useData();

  // Local UI State
  const [currentView, setCurrentView] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [inventorySearch, setInventorySearch] = useState('');
  
  // Modal States
  const [showProductModal, setShowProductModal] = useState(false);
  const [showTxnModal, setShowTxnModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [showThirdPartyModal, setShowThirdPartyModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showTour, setShowTour] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [pendingView, setPendingView] = useState(null);
  const [thirdPartyType, setThirdPartyType] = useState('CUSTOMER');

  // Handle Spotlight Shortcuts
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setIsSpotlightOpen(prev => !prev); }
      if (e.key === 'Escape') {
        setIsSpotlightOpen(false); setShowOverrideModal(false); setShowProductModal(false); setShowTxnModal(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Sync Onboarding/Tour Status
  useEffect(() => {
    if (user?.business_profile_details) {
      setTimeout(() => {
        setShowOnboarding(!user.business_profile_details.onboarding_completed);
      }, 100);
    }
  }, [user]);

  // Permission Checks (UI Logic)
  const visualPermission = (view) => {
    if (!user) return false;
    if (user.is_superuser || user.username === 'admin' || user.role_name === 'Super Usuario') return true;
    const role = user.role;
    if (!role) return false;
    const permMap = {
      'dashboard': true, 'accounting': role.can_view_accounting, 'ledger': role.can_view_accounting,
      'inventory': role.can_manage_inventory, 'hr': role.can_manage_hr, 'audit': role.can_view_reports,
      'financial_tools': role.can_view_reports, 'crm': role.can_sell, 'pos': role.can_sell,
      'invoices': role.can_sell, 'expenses': role.can_view_accounting, 'aeterno_ai': true, 'settings': true
    };
    return !!permMap[view];
  };

  const checkPermission = (view) => {
    if (visualPermission(view)) return true;
    setPendingView(view);
    setShowOverrideModal(true);
    return false;
  };

  const handleCheckoutSubmit = async (checkoutData) => {
    try {
      const res = await fetch(`${API_URL}/checkout/`, { 
        method: 'POST', 
        headers: getHeaders(), 
        body: JSON.stringify(checkoutData) 
      });
      if (res.ok) { fetchData(); setCurrentView('dashboard'); }
    } catch (err) { console.error(err); }
  };

  // Render Strategy
  if (appState === 'splash') return <SplashScreen onComplete={() => setAppState(localStorage.getItem('access_token') ? 'dashboard' : 'auth')} />;
  if (appState === 'auth') return <AuthScreen onLoginSuccess={() => setAppState('dashboard')} />;

  if (!user && appState === 'dashboard') {
    return (
      <div className="splash-screen" style={{ background: '#050505' }}>
        <div className="splash-content animate-fade-in" style={{ textAlign: 'center' }}>
          <div className="brand-dot" style={{ margin: '0 auto 20px', width: '20px', height: '20px' }}></div>
          {apiError ? (
            <>
              <h2 style={{ color: '#ef4444', fontSize: '14px', letterSpacing: '3px' }}>FALLO DE PROTOCOLO</h2>
              <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button onClick={() => fetchData()} className="btn-primary" disabled={loading}>
                  {loading ? 'RECONECTANDO...' : 'REINTENTAR'}
                </button>
                <button onClick={logout} className="btn-secondary" disabled={loading}>SALIR</button>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ color: '#fff', fontSize: '14px', letterSpacing: '3px' }}>AETERNO OS: INICIANDO</h2>
              <div className="skeleton" style={{ width: '200px', height: '1px', margin: '20px auto' }}></div>
            </>
          )}
        </div>
      </div>
    );
  }

  const spotlightItems = [
    { label: 'Ir a Dashboard', category: 'Navegación', icon: <LayoutDashboard size={14} />, action: () => setCurrentView('dashboard') },
    { label: 'Nueva Venta (POS)', category: 'Navegación', icon: <ShoppingCart size={14} />, action: () => setCurrentView('pos') },
    { label: 'Ver Inventario', category: 'Navegación', icon: <Boxes size={14} />, action: () => setCurrentView('inventory') },
    { label: 'Agenda Corporativa', category: 'Navegación', icon: <Calendar size={14} />, action: () => setCurrentView('calendar') },
    { label: 'Chat Interno', category: 'Comunicación', icon: <MessageSquare size={14} />, action: () => setCurrentView('chat') },
    { label: 'Consultar AI', category: 'IA', icon: <Brain size={14} />, action: () => setCurrentView('aeterno_ai') },
  ];

  return (
    <ErrorBoundary>
      <Spotlight isOpen={isSpotlightOpen} onClose={() => setIsSpotlightOpen(false)} items={spotlightItems} onSelect={(item) => item.action()} />

      <div className={`app-layout ${isSidebarCollapsed ? 'collapsed-layout' : ''}`}>
        <Sidebar 
          collapsed={isSidebarCollapsed} setCollapsed={setIsSidebarCollapsed}
          currentView={currentView} setCurrentView={setCurrentView}
          user={user} visualPermission={visualPermission} checkPermission={checkPermission}
          handleLogout={logout} handleClockToggle={handleClockToggle}
        />

        <main className="main-workspace">
          {currentView === 'dashboard' && <DashboardView user={user} kpis={kpis} invoices={invoices} setCurrentView={setCurrentView} />}
          {currentView === 'superadmin' && <SuperAdminView user={user} />}
          {currentView === 'inventory' && <InventoryView products={products} inventorySearch={inventorySearch} setInventorySearch={setInventorySearch} setShowProductModal={setShowProductModal} setSelectedProduct={setSelectedProduct} setShowTxnModal={setShowTxnModal} />}
          {(currentView === 'ledger' || currentView === 'subsidiary' || currentView === 'journal') && (
            <AccountingView 
              generalLedger={generalLedger} 
              journalEntries={journalEntries}
              currentView={currentView} 
              setCurrentView={setCurrentView} 
            />
          )}
          {currentView === 'crm' && <CRMView customers={customers} suppliers={suppliers} onAddThirdParty={(type) => { setThirdPartyType(type); setShowThirdPartyModal(true); }} />}
          {currentView === 'hr' && <HRView user={user} employees={employees} roles={roles} setShowEmployeeModal={setShowEmployeeModal} onEditEmployee={(emp) => { setEditingEmployee(emp); setShowEmployeeModal(true); }} fetchData={fetchData} />}
          
          {currentView === 'pos' && <POS products={products} customers={customers} onSubmitCheckout={handleCheckoutSubmit} onAddCustomer={() => { setThirdPartyType('CUSTOMER'); setShowThirdPartyModal(true); }} baseCurrency={user?.business_profile_details?.currency || 'USD'} />}
          {currentView === 'invoices' && <><header className="top-bar"><h2>Facturación Master</h2></header><InvoiceManager invoices={invoices} /></>}
          {currentView === 'expenses' && <Expenses />}
          {currentView === 'financial_tools' && <><header className="top-bar"><h2>Ingeniería Económica</h2></header><FinancialTools /></>}
          {currentView === 'aeterno_ai' && <AeternoAI kpis={kpis} invoices={invoices} employees={employees} />}
          
          {currentView === 'calendar' && <CalendarView />}
          {currentView === 'projects' && <ProjectManager />}
          {currentView === 'chat' && <CompanyChat />}
          {(currentView === 'audit' || currentView === 'accounting') && <AuditLog logs={auditLogs} />}
          {currentView === 'settings' && <><header className="top-bar"><h2>Configuración</h2></header><Settings user={user} fetchData={fetchData} setShowTour={setShowTour} API_URL={API_URL} getHeaders={getHeaders} /></>}
        </main>
      </div>

      {/* Modular Modals */}
      <ProductModal isOpen={showProductModal} onClose={() => setShowProductModal(false)} />
      <InventoryTxnModal isOpen={showTxnModal} onClose={() => setShowTxnModal(false)} product={selectedProduct} />
      <EmployeeModal isOpen={showEmployeeModal} onClose={() => { setShowEmployeeModal(false); setEditingEmployee(null); }} employee={editingEmployee} roles={roles} />
      <OverrideModal isOpen={showOverrideModal} onClose={() => setShowOverrideModal(false)} onGrant={() => setCurrentView(pendingView)} />

      {showOnboarding && <OnboardingWizard user={user} onComplete={() => setShowOnboarding(false)} />}
      {showTour && <AeternoTour onComplete={() => setShowTour(false)} />}
      
      <ThirdPartyModal 
        isOpen={showThirdPartyModal} onClose={() => setShowThirdPartyModal(false)} type={thirdPartyType}
        onSuccess={() => fetchData()}
      />

      {toast && (
        <div className={`toast-notification ${toast.type}`}>
          <UserCheck size={18} />
          <span>{toast.message}</span>
        </div>
      )}
    </ErrorBoundary>
  );
}

export default App;
