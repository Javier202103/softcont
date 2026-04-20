import React, { useState } from 'react';
import { X, Package, Tag, DollarSign, Camera, BarChart3 } from 'lucide-react';
import { useData } from '../../DataContext';

export function ProductModal({ isOpen, onClose }) {
  const { API_URL, getHeaders, fetchData, showToast } = useData();
  const [saving, setSaving] = useState(false);
  const [newProduct, setNewProduct] = useState({
    item_type: 'PRODUCT', sku: '', barcode: '', name: '', 
    category: '', brand: '', internal_price: '', 
    min_stock_alert: '5', stock_quantity: '0'
  });

  const resetForm = () => {
    setNewProduct({
      item_type: 'PRODUCT', sku: '', barcode: '', name: '', 
      category: '', brand: '', internal_price: '', 
      min_stock_alert: '5', stock_quantity: '0'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const finalSku = newProduct.sku.trim() || `AET-${Date.now().toString().slice(-6)}`;
      
      // Build clean payload — remove empty optional fields
      const payload = {
        item_type: newProduct.item_type,
        sku: finalSku,
        name: newProduct.name.trim(),
        internal_price: parseFloat(newProduct.internal_price),
        min_stock_alert: parseInt(newProduct.min_stock_alert) || 5,
        stock_quantity: parseInt(newProduct.stock_quantity) || 0,
      };

      // Only add optional fields if they have values
      if (newProduct.barcode.trim()) payload.barcode = newProduct.barcode.trim();
      if (newProduct.category.trim()) payload.category = newProduct.category.trim();
      if (newProduct.brand.trim()) payload.brand = newProduct.brand.trim();

      // Check for image file
      const fileInput = e.target.querySelector('input[type="file"]');
      const hasImage = fileInput?.files?.[0];

      let res;
      if (hasImage) {
        // Use FormData for file uploads
        const formData = new FormData();
        Object.entries(payload).forEach(([k, v]) => formData.append(k, String(v)));
        formData.append('image', fileInput.files[0]);
        res = await fetch(`${API_URL}/products/`, {
          method: 'POST',
          headers: { 'Authorization': getHeaders().Authorization },
          body: formData
        });
      } else {
        // Use JSON for text-only submissions (more reliable)
        res = await fetch(`${API_URL}/products/`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        resetForm();
        onClose();
        await fetchData();
        showToast("Producto registrado exitosamente en el sistema");
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error("API Error:", errorData);
        const firstError = Object.values(errorData)?.[0];
        const errorMsg = Array.isArray(firstError) ? firstError[0] : "Verifique los campos obligatorios";
        showToast(`Error: ${errorMsg}`, "error");
      }
    } catch (err) {
      console.error("Network Error:", err);
      showToast("Error de conexión con el servidor", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const update = (field, value) => setNewProduct(prev => ({ ...prev, [field]: value }));

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-effect animate-scale-up" style={{ width: '640px', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Package size={20} color="var(--accent-primary)" />
            <h2 style={{ letterSpacing: '1px' }}>REGISTRO DE NUEVO ÍTEM</h2>
          </div>
          <X onClick={onClose} style={{ cursor: 'pointer' }} />
        </div>

        <form onSubmit={handleSubmit} className="pro-form">
          {/* Tipo + SKU */}
          <div className="form-row">
            <div className="form-group">
              <label><Tag size={12} style={{ marginRight: 4 }} />Tipo de Ítem</label>
              <select value={newProduct.item_type} onChange={(e) => update('item_type', e.target.value)}>
                <option value="PRODUCT">PRODUCTO (Tangible)</option>
                <option value="SERVICE">SERVICIO (Intangible)</option>
              </select>
            </div>
            <div className="form-group">
              <label>SKU / Código Interno</label>
              <input type="text" value={newProduct.sku} onChange={(e) => update('sku', e.target.value)} placeholder="Auto-generado si vacío" />
            </div>
          </div>

          {/* Nombre + Barcode */}
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Nombre del Producto / Servicio *</label>
              <input type="text" value={newProduct.name} onChange={(e) => update('name', e.target.value)} required placeholder="Ej: Monitor LED 27 pulgadas" />
            </div>
            {newProduct.item_type === 'PRODUCT' && (
              <div className="form-group" style={{ flex: 1 }}>
                <label>Código de Barras</label>
                <input type="text" value={newProduct.barcode} onChange={(e) => update('barcode', e.target.value)} placeholder="Escanear..." />
              </div>
            )}
          </div>

          {/* Categoría + Marca */}
          <div className="form-row">
            <div className="form-group">
              <label>Categoría</label>
              <input type="text" value={newProduct.category} onChange={(e) => update('category', e.target.value)} placeholder="Ej: Electrónica, Alimentos..." />
            </div>
            <div className="form-group">
              <label>Marca / Fabricante</label>
              <input type="text" value={newProduct.brand} onChange={(e) => update('brand', e.target.value)} placeholder="Ej: Samsung, Generic..." />
            </div>
          </div>

          {/* Precio + Stock + Alerta */}
          <div className="form-row">
            <div className="form-group">
              <label><DollarSign size={12} style={{ marginRight: 4 }} />Precio de Venta *</label>
              <input type="number" step="0.01" min="0" value={newProduct.internal_price} onChange={(e) => update('internal_price', e.target.value)} required placeholder="0.00" />
            </div>
            {newProduct.item_type === 'PRODUCT' && (
              <>
                <div className="form-group">
                  <label><BarChart3 size={12} style={{ marginRight: 4 }} />Stock Inicial</label>
                  <input type="number" min="0" value={newProduct.stock_quantity} onChange={(e) => update('stock_quantity', e.target.value)} placeholder="0" />
                </div>
                <div className="form-group">
                  <label>Alerta Mínimo</label>
                  <input type="number" min="0" value={newProduct.min_stock_alert} onChange={(e) => update('min_stock_alert', e.target.value)} placeholder="5" />
                </div>
              </>
            )}
          </div>

          {/* Imagen */}
          <div className="form-group-full">
            <label><Camera size={12} style={{ marginRight: 4 }} />Imagen de Referencia (Opcional)</label>
            <input type="file" accept="image/*" className="form-control" style={{ fontSize: '12px' }} />
          </div>

          <div className="modal-actions" style={{ marginTop: '20px' }}>
            <button type="button" className="btn-secondary" onClick={() => { resetForm(); onClose(); }} disabled={saving}>CANCELAR</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'GUARDANDO...' : 'CONFIRMAR Y GUARDAR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
