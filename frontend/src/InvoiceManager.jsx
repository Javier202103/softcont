import React, { useState } from 'react';
import { FileText, Eye, CheckCircle, XCircle, Download } from 'lucide-react';
import { PDFService } from './PDFService';

export function InvoiceManager({ invoices }) {
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'PAID': return <span style={{background: 'var(--accent-positive)', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold'}}>PAGADA</span>;
      case 'DRAFT': return <span style={{background: 'var(--text-secondary)', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold'}}>BORRADOR</span>;
      case 'ISSUED': return <span style={{background: 'var(--accent-hover)', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold'}}>PENDIENTE</span>;
      case 'CANCELLED': return <span style={{background: 'var(--accent-negative)', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold'}}>ANULADA</span>;
      default: return null;
    }
  };

  return (
    <div className="content-padding animate-fade-up">
      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th><FileText size={14}/> Nro. Factura</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Tercero</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>No hay comprobantes emitidos.</td></tr>
            ) : invoices.map(inv => (
              <tr key={inv.id}>
                <td style={{fontWeight: 'bold'}}>{inv.number}</td>
                <td>{inv.invoice_type === 'SALE' ? 'Venta (CXC)' : 'Compra (CXP)'}</td>
                <td>{inv.date}</td>
                <td>{inv.customer_name || inv.supplier_name || 'Venta de Mostrador'}</td>
                <td style={{color: inv.invoice_type === 'SALE' ? 'var(--accent-positive)' : 'inherit'}}>$ {parseFloat(inv.total_amount).toLocaleString()}</td>
                <td>{getStatusBadge(inv.status)}</td>
                <td>
                  <button className="btn-secondary" style={{padding: '4px', display:'flex', alignItems:'center', gap: 4}} onClick={() => setSelectedInvoice(inv)}>
                    <Eye size={12}/> Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedInvoice && (
        <div className="modal-overlay">
          <div className="modal-content" style={{width: '600px'}}>
             <div className="modal-header">
                <div style={{display:'flex', alignItems: 'center', gap: 10}}>
                   <FileText size={20}/> <h2>Factura {selectedInvoice.number}</h2>
                </div>
                <XCircle style={{cursor:'pointer'}} onClick={() => setSelectedInvoice(null)}/>
             </div>
             <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 20}}>
                <div>
                   <p style={{fontSize: 12, color: 'var(--text-secondary)'}}>Emitido por: {selectedInvoice.creator_name}</p>
                   <p style={{fontSize: 12, color: 'var(--text-secondary)'}}>Fecha: {selectedInvoice.date}</p>
                </div>
                <div style={{textAlign: 'right'}}>
                   <p style={{fontSize: 12, color: 'var(--text-secondary)'}}>A nombre de: <strong>{selectedInvoice.customer_name || selectedInvoice.supplier_name || 'Consumidor Final'}</strong></p>
                   <div>{getStatusBadge(selectedInvoice.status)}</div>
                </div>
             </div>

             <div className="table-panel">
               <table className="data-table">
                  <thead style={{background: 'var(--bg-tertiary)'}}>
                     <tr><th>Cant.</th><th>Descripción</th><th>P. Unit.</th><th>Subtotal</th></tr>
                  </thead>
                  <tbody>
                     {selectedInvoice.lines?.map(line => (
                        <tr key={line.id}>
                          <td>{line.quantity}</td>
                          <td>{line.product_name || line.description}</td>
                          <td>${parseFloat(line.unit_price).toLocaleString()}</td>
                          <td>${parseFloat(line.subtotal).toLocaleString()}</td>
                        </tr>
                     ))}
                     <tr style={{background: 'var(--bg-tertiary)'}}>
                        <td colSpan="3" style={{textAlign: 'right', fontWeight: 'bold'}}>TOTAL:</td>
                        <td style={{fontWeight: 'bold'}}>${parseFloat(selectedInvoice.total_amount).toLocaleString()}</td>
                     </tr>
                  </tbody>
               </table>
             </div>
             
             <button className="btn-primary" style={{width: '100%', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}} onClick={() => {
                const invoiceToExport = {
                    ...selectedInvoice,
                    created_at: selectedInvoice.date,
                    third_party_details: {
                        name: selectedInvoice.customer_name || selectedInvoice.supplier_name || 'Cliente de Mostrador',
                        tax_id: selectedInvoice.tax_id || 'N/A',
                        address: 'Dirección Comercial'
                    },
                    items: selectedInvoice.lines?.map(l => ({
                        product_name: l.product_name,
                        quantity: l.quantity,
                        unit_price: l.unit_price
                    })) || []
                };
                PDFService.exportInvoice(invoiceToExport);
             }}>
                <Download size={14} /> EXPORTAR FACTURA PROFESIONAL (PDF)
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
