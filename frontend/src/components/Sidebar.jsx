import React, { useState } from 'react';
import { 
  LayoutDashboard, ShoppingCart, Receipt, BookOpen, Users, 
  Brain, Calculator, Activity, Shield, Palette, Lock, 
  LogOut, ChevronLeft, ChevronRight, Clock, Server, 
  ChevronDown, DollarSign as DollarIcon, Briefcase, Settings as SettingsIcon, Package,
  List, Zap, Calendar, Layout, MessageSquare
} from 'lucide-react';

export function Sidebar({ 
  collapsed, setCollapsed, currentView, setCurrentView, 
  user, visualPermission, checkPermission, handleLogout, 
  handleClockToggle, clockLoading 
}) {
  const [expandedGroups, setExpandedGroups] = useState([]);

  const toggleGroup = (groupId) => {
    if (collapsed) {
      setCollapsed(false);
      setExpandedGroups(prev => prev.includes(groupId) ? prev : [...prev, groupId]);
      return;
    }
    setExpandedGroups(prev => 
      prev.includes(groupId) ? prev.filter(g => g !== groupId) : [...prev, groupId]
    );
  };

  const groups = [
    {
      id: 'main',
      label: 'Vista General',
      items: [
        { id: 'dashboard', label: 'Dashboard Inteligente', icon: <LayoutDashboard size={18} />, perm: 'dashboard' },
      ]
    },
    {
      id: 'colaboracion',
      label: 'Colaboración',
      icon: <Users size={18} />,
      items: [
        { id: 'calendar', label: 'Agenda & Eventos', icon: <Calendar size={16} />, perm: 'dashboard' },
        { id: 'projects', label: 'Plan de Proyectos', icon: <Layout size={16} />, perm: 'dashboard' },
        { id: 'chat', label: 'Chat Corporativo', icon: <MessageSquare size={16} />, perm: 'dashboard' },
      ]
    },
    {
      id: 'operaciones',
      label: 'Operaciones',
      icon: <ShoppingCart size={18} />,
      items: [
        { id: 'pos', label: 'Caja Terminal POS', icon: <ShoppingCart size={16} />, perm: 'pos' },
        { id: 'invoices', label: 'Facturación / Ventas', icon: <Receipt size={16} />, perm: 'invoices' },
        { id: 'crm', label: 'Clientes & Proveedores', icon: <Users size={16} />, perm: 'crm' },
        { id: 'expenses', label: 'Gastos y Compras', icon: <DollarIcon size={16} />, perm: 'expenses' },
      ]
    },
    {
      id: 'contabilidad',
      label: 'Contabilidad',
      icon: <BookOpen size={18} />,
      items: [
        { id: 'ledger', label: 'Libro Mayor', icon: <BookOpen size={16} />, perm: 'ledger' },
        { id: 'journal', label: 'Libro Diario', icon: <List size={16} />, perm: 'ledger' },
      ]
    },
    {
      id: 'inventario',
      label: 'Inventario',
      icon: <Package size={18} />,
      items: [
        { id: 'inventory', label: 'Stock & Existencias', icon: <Package size={16} />, perm: 'inventory' },
        { id: 'audit', label: 'Auditoría Central', icon: <Shield size={16} />, perm: 'audit' },
      ]
    },
    {
      id: 'admin',
      label: 'Administración',
      icon: <Briefcase size={18} />,
      items: [
        { id: 'hr', label: 'Gestión de RRHH', icon: <Users size={16} />, perm: 'hr' },
        { id: 'aeterno_ai', label: 'Aeterno AI', icon: <Brain size={16} />, perm: 'aeterno_ai' },
        { id: 'financial_tools', label: 'Ingeniería Económica', icon: <Calculator size={16} />, perm: 'financial_tools' },
      ]
    },
    {
      id: 'settings_group',
      label: 'Sistema',
      items: [
        { id: 'settings', label: 'Configuración', icon: <SettingsIcon size={18} />, perm: 'settings' },
      ]
    }
  ];

  if (user?.is_superuser) {
    groups.push({
      id: 'saas',
      label: 'SaaS / Control',
      items: [
        { id: 'superadmin', label: 'Hyper-Control SaaS', icon: <Server size={18} color="var(--accent-negative)" />, perm: 'dashboard' }
      ]
    });
  }

  return (
    <aside className={`sidebar glass-effect ${collapsed ? 'collapsed' : ''}`} style={{ borderRight: '1px solid var(--border-color)', zIndex: 100 }}>
      <div className="brand-header" style={{ height: '80px', padding: '0 24px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '20px', letterSpacing: '4px', fontWeight: 800 }}>
          <Zap size={22} color="var(--accent-primary)" strokeWidth={3} />
          {!collapsed && <span>AETERNO</span>}
        </h1>
        <button className="collapse-toggle" onClick={() => setCollapsed(!collapsed)} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      
      <nav className="nav-menu" style={{ overflowY: 'auto', padding: '20px 12px' }}>
        {groups.map(group => {
          const isExpanded = expandedGroups.includes(group.id) || !group.icon;
          const hasVisibleItems = group.items.some(item => visualPermission(item.perm));
          if (!hasVisibleItems) return null;

          return (
            <div key={group.id} className="nav-group" style={{ marginBottom: '16px' }}>
              {group.label && group.icon && !collapsed && (
                <button 
                  className={`nav-group-header ${isExpanded ? 'expanded' : ''}`}
                  onClick={() => toggleGroup(group.id)}
                  style={{ color: 'var(--text-muted)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px', padding: '4px 8px' }}
                >
                  <span className="group-label">{group.label}</span>
                  <ChevronDown size={12} className="arrow" />
                </button>
              )}
              
              <div className={`nav-group-content ${isExpanded || collapsed || !group.icon ? 'show' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {group.items.map(item => {
                  const hasPerm = visualPermission(item.perm);
                  if (!hasPerm && !collapsed) return null;
                  const isActive = currentView === item.id;

                  return (
                    <a 
                      key={item.id}
                      href="#" 
                      className={`nav-link ${isActive ? 'active' : ''}`} 
                      onClick={(e) => {
                        e.preventDefault();
                        if (checkPermission(item.perm)) setCurrentView(item.id);
                      }}
                      style={{ 
                        borderRadius: '10px', 
                        padding: collapsed ? '12px' : '10px 16px',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        background: isActive ? 'rgba(28, 129, 140, 0.1)' : 'transparent',
                        border: isActive ? '1px solid rgba(28, 129, 140, 0.2)' : '1px solid transparent'
                      }}
                    >
                      <div style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>{item.icon}</div>
                      {!collapsed && <span style={{ fontWeight: isActive ? 700 : 500 }}>{item.label}</span>}
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="user-footer" style={{ padding: '20px', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
        <div className="avatar-initial" style={{ 
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'var(--bg-tertiary)', border: user?.is_superuser ? '2px solid var(--accent-negative)' : '1px solid var(--border-color)',
          fontSize: '14px', fontWeight: 700, color: 'var(--accent-primary)'
        }}>
          {user?.username?.[0]?.toUpperCase()}
        </div>
        {!collapsed && (
          <div className="user-details" style={{ marginLeft: '12px', flex: 1 }}>
            <span className="name" style={{ fontSize: '13px', fontWeight: 700, display: 'block' }}>{user?.username?.toUpperCase()}</span>
            
            {/* DESTACADO: Botón de Asistencia */}
            <button 
              className="clock-btn" 
              onClick={() => handleClockToggle()}
              disabled={clockLoading}
              style={{ 
                 marginTop: '6px', width: '100%', padding: '6px', borderRadius: '6px',
                 background: user?.is_clocked_in ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                 border: `1px solid ${user?.is_clocked_in ? 'var(--accent-positive)' : 'var(--border-color)'}`,
                 cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                 transition: 'all 0.2s',
                 boxShadow: user?.is_clocked_in ? '0 0 10px rgba(16, 185, 129, 0.2)' : 'none'
              }}
              title="Registrar Hora de Asistencia"
            >
              <Clock size={12} color={user?.is_clocked_in ? 'var(--accent-positive)' : 'var(--text-muted)'} />
              <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.5px', color: user?.is_clocked_in ? 'var(--accent-positive)' : 'var(--text-muted)' }}>
                {clockLoading ? 'SINC...' : (user?.is_clocked_in ? 'MARCAR SALIDA' : 'MARCAR ENTRADA')}
              </span>
            </button>

          </div>
        )}
        {!collapsed && (
          <button className="logout-btn" onClick={handleLogout} style={{ marginLeft: '8px', opacity: 0.5, transition: 'opacity 0.2s', alignSelf: 'flex-start' }} title="Cerrar Sesión">
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
}
