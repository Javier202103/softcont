import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, Trash2, DollarSign, CheckCircle, Plus, Tag, Calculator, UserPlus, Users, FileText, XCircle } from 'lucide-react';
import { PDFService } from './PDFService';

export function POS({ products, customers, onSubmitCheckout, onAddCustomer }) {
  const [cart, setCart] = useState([]);
  const [exchangeRate, setExchangeRate] = useState(() => parseFloat(localStorage.getItem('pos_exchange_rate')) || 1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Checkout Modal States
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerMode, setCustomerMode] = useState('GENERIC'); // GENERIC, EXISTING
  const [selectedCustomerId, setSelectedCustomerId] = useState('');

  useEffect(() => {
    localStorage.setItem('pos_exchange_rate', exchangeRate);
  }, [exchangeRate]);
  
  const filteredProducts = products.filter(p => 
    (p?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p?.sku || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id);
      if (existing) {
        return prev.map(item => item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product_id: product.id, name: product.name, price: parseFloat(product.internal_price), quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => setCart(cart.filter(item => item.product_id !== productId));
  const updateQuantity = (productId, qty) => {
    if (qty < 1) return;
    setCart(cart.map(item => item.product_id === productId ? { ...item, quantity: qty } : item));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.16; // 16% IVA
  const total = subtotal + tax;

  const handleStartCheckout = () => {
    if (cart.length === 0) return;
    setShowCheckout(true);
  };

  const confirmCheckout = () => {
    const finalCustomerId = customerMode === 'GENERIC' ? null : selectedCustomerId;
    if (customerMode === 'EXISTING' && !finalCustomerId) {
      alert("Debes seleccionar un cliente de la lista.");
      return;
    }

    const checkoutData = {
      customer_id: finalCustomerId,
      items: cart,
      total_amount: total
    };

    onSubmitCheckout(checkoutData);

    // Optional Auto-Export localized Factura
    const activeCustomer = customers.find(c => String(c.id) === String(finalCustomerId));
    const invoiceToExport = {
      number: `POS-${Date.now().toString().slice(-6)}`,
      created_at: new Date().toLocaleDateString(),
      third_party_details: {
        name: activeCustomer ? activeCustomer.name : 'Venta de Mostrador',
        tax_id: activeCustomer ? activeCustomer.tax_id : 'N/A'
      },
      items: cart.map(c => ({ product_name: c.name, quantity: c.quantity, unit_price: c.price })),
      total_amount: total
    };
    
    // Asynchronously export PDF so as not to block UI reset
    setTimeout(() => { PDFService.exportInvoice(invoiceToExport); }, 500);

    setCart([]);
    setShowCheckout(false);
    setCustomerMode('GENERIC');
    setSelectedCustomerId('');
  };

  return (
    <div className="pos-container animate-fade-up glass-effect" style={{ display: 'flex', height: 'calc(100vh - 40px)', background: 'var(--bg-primary)' }}>
      {/* CATALOG AREA */}
      <div className="pos-catalog" style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* TOP BAR / RATE */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '20px' }}>
          <div className="pos-search" style={{ flex: 1, position: 'relative' }}>
            <Search size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Buscar ítem por código, SKU o nombre..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%', padding: '14px 14px 14px 45px', borderRadius: '12px',
                border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)',
                color: 'var(--text-primary)', fontSize: '14px', outline: 'none', transition: 'all 0.2s'
              }}
            />
          </div>
          
          <div style={{ 
            display: 'flex', alignItems: 'center', gap: '15px', background: 'rgba(28, 129, 140, 0.1)', 
            padding: '10px 20px', borderRadius: '12px', border: '1px solid rgba(28, 129, 140, 0.3)' 
          }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: '1px' }}>TASA DEL DÍA (BCV)</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Conversión en tiempo real</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-primary)', borderRadius: '8px', padding: '4px 10px', border: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold', marginRight: '5px' }}>Bs.</span>
              <input 
                type="number" 
                step="0.01" 
                value={exchangeRate} 
                onChange={e => setExchangeRate(e.target.value)}
                style={{ 
                  width: '70px', border: 'none', background: 'transparent', color: 'var(--text-primary)', 
                  fontWeight: 800, fontSize: '16px', outline: 'none', textAlign: 'right' 
                }}
              />
            </div>
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="pos-products-grid" style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px', alignContent: 'start' }}>
          {filteredProducts.map(p => (
            <div key={p.id} className="pos-product-card" onClick={() => addToCart(p)} style={{
              background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', 
              overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column'
            }}>
              <div className="pos-product-image" style={{ height: '120px', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {p.image ? (
                  <img src={p.image.startsWith('http') ? p.image : `http://127.0.0.1:8000${p.image}`} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Tag size={32} color="var(--text-muted)" opacity={0.5} />
                )}
              </div>
              <div className="pos-product-info" style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h4 style={{ fontSize: '13px', margin: 0, fontWeight: 700, lineHeight: 1.3, height: '34px', overflow: 'hidden' }}>{p.name}</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                    {p.item_type === 'PRODUCT' ? `STOCK: ${p.stock_quantity}` : 'SERVICIO'}
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--accent-positive)' }}>${parseFloat(p.internal_price).toLocaleString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SIDEBAR TICKET */}
      <div className="pos-sidebar" style={{ width: '380px', background: 'rgba(0,0,0,0.15)', borderLeft: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-tertiary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calculator size={18} color="var(--accent-primary)" />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, letterSpacing: '0.5px' }}>TERMINAL DE COBRO</h3>
          </div>
        </div>

        <div className="pos-cart-list" style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {cart.length === 0 && (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '10px' }}>
              <ShoppingCart size={40} opacity={0.2} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>El carrito está vacío</span>
            </div>
          )}
          {cart.map(item => (
            <div key={item.product_id} className="pos-cart-item" style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{item.name}</span>
                <span style={{ fontSize: '13px', fontWeight: 800 }}>${(item.price * item.quantity).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Cant:</span>
                  <input 
                    type="number" 
                    value={item.quantity} 
                    onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value))} 
                    style={{ width: '50px', padding: '4px', borderRadius: '4px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>x ${item.price.toLocaleString()}</span>
                </div>
                <Trash2 size={14} color="var(--accent-negative)" style={{ cursor: 'pointer', padding: '4px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }} onClick={() => removeFromCart(item.product_id)}/>
              </div>
            </div>
          ))}
        </div>

        <div className="pos-totals" style={{ padding: '20px', borderTop: '1px solid var(--border-color)', background: 'var(--bg-tertiary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            <span>Subtotal</span><span>${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            <span>IVA (16%)</span><span>${tax.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '20px', color: 'var(--text-primary)', fontWeight: 800 }}>
            <span>TOTAL REF.</span><span>${total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(20, 184, 166, 0.1)', borderRadius: '8px', border: '1px solid rgba(20, 184, 166, 0.2)', marginBottom: '20px', color: '#14b8a6', fontWeight: 800, fontSize: '17px' }}>
            <span>TOTAL Bs.</span><span>Bs. {(total * exchangeRate).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
          </div>

          <button 
            className="btn-primary" 
            style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '14px', fontWeight: 800, letterSpacing: '1px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }} 
            onClick={handleStartCheckout}
            disabled={cart.length === 0}
          >
            PROCESAR VENTA <CheckCircle size={18} />
          </button>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckout && (
        <div className="modal-overlay" style={{ zIndex: 100 }}>
          <div className="modal-content animate-fade-up" style={{ width: '500px', padding: '30px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle size={24} color="var(--accent-primary)" />
                <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>CONFIRMACIÓN DE PAGO</h2>
              </div>
              <XCircle size={24} onClick={() => setShowCheckout(false)} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} />
            </div>

            <div style={{ padding: '20px', background: 'rgba(28, 129, 140, 0.05)', borderRadius: '12px', border: '1px solid rgba(28, 129, 140, 0.1)', marginBottom: '24px' }}>
               <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '5px', fontWeight: 600 }}>MONTO A COBRAR:</p>
               <div style={{ fontSize: '28px', fontWeight: 900, color: 'var(--accent-positive)', marginBottom: '4px' }}>${total.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
               <div style={{ fontSize: '15px', fontWeight: 800, color: '#14b8a6' }}>EQUIV: Bs. {(total * exchangeRate).toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
            </div>

            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.5px' }}>¿A QUIÉN SE LE FACTURA?</h3>
            
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <button 
                onClick={() => setCustomerMode('GENERIC')}
                style={{ 
                  flex: 1, padding: '12px', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  background: customerMode === 'GENERIC' ? 'rgba(28, 129, 140, 0.15)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${customerMode === 'GENERIC' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  color: customerMode === 'GENERIC' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontWeight: 700, fontSize: '12px', transition: 'all 0.2s'
                }}
              >
                <Users size={20} /> Mostrador
              </button>
              <button 
                onClick={() => setCustomerMode('EXISTING')}
                style={{ 
                  flex: 1, padding: '12px', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  background: customerMode === 'EXISTING' ? 'rgba(28, 129, 140, 0.15)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${customerMode === 'EXISTING' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  color: customerMode === 'EXISTING' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontWeight: 700, fontSize: '12px', transition: 'all 0.2s'
                }}
              >
                <FileText size={20} /> Frecuente
              </button>
            </div>

            {customerMode === 'EXISTING' && (
              <div className="animate-fade-up" style={{ marginBottom: '24px' }}>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>SELECCIONA EL CLIENTE</label>
                <select 
                  value={selectedCustomerId}
                  onChange={e => setSelectedCustomerId(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', marginBottom: '12px' }}
                >
                  <option value="">-- Buscar en base de datos --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.tax_id || 'S/N'})</option>)}
                </select>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ height: '1px', background: 'var(--border-color)', flex: 1 }} />
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>O CREA UNO NUEVO</span>
                  <div style={{ height: '1px', background: 'var(--border-color)', flex: 1 }} />
                </div>

                <button 
                  onClick={() => { setShowCheckout(false); onAddCustomer(); }}
                  style={{ 
                    width: '100%', marginTop: '12px', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)',
                    border: '1px dashed var(--text-muted)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    cursor: 'pointer', fontSize: '12px', fontWeight: 600
                  }}
                >
                  <UserPlus size={14} /> Registrar Nuevo Cliente 
                </button>
              </div>
            )}

            <button 
              className="btn-primary" 
              onClick={confirmCheckout}
              style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '14px', fontWeight: 800, letterSpacing: '1px' }}
            >
              EMITIR FACTURA PERSONALIZADA
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
