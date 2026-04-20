import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, X, Bell } from 'lucide-react';
import { useData } from '../DataContext';

export function CalendarView() {
  const { calendarEvents, fetchData, API_URL, getHeaders, showToast } = useData();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', description: '', date: new Date().toISOString().split('T')[0], is_global: false });

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long' });

  const days = [];
  const startDay = firstDayOfMonth(year, month);
  const totalDays = daysInMonth(year, month);

  // Fill empty days
  for (let i = 0; i < startDay; i++) days.push(null);
  // Fill actual days
  for (let i = 1; i <= totalDays; i++) days.push(i);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/calendar-events/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newEvent)
      });
      if (res.ok) {
        showToast("Evento programado exitosamente");
        setShowModal(false);
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="calendar-view animate-fade-in">
      <header className="top-bar glass-effect">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CalendarIcon size={20} color="var(--accent-primary)" />
          <h2 style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800 }}>Agenda & Eventos Corporativos</h2>
        </div>
        
        <div style={{ display: 'flex', gap: '15px', marginLeft: 'auto', alignItems: 'center' }}>
          <div className="calendar-nav" style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(255,255,255,0.05)', padding: '5px 15px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
             <button onClick={prevMonth} className="btn-icon"><ChevronLeft size={16}/></button>
             <span style={{ fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', minWidth: '120px', textAlign: 'center' }}>{monthName} {year}</span>
             <button onClick={nextMonth} className="btn-icon"><ChevronRight size={16}/></button>
          </div>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> AGENDAR FECHA
          </button>
        </div>
      </header>

      <div className="content-padding">
        <div className="calendar-grid glass-effect" style={{ padding: '20px', borderRadius: '16px' }}>
          <div className="calendar-header-days" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '10px' }}>
            {['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '1px' }}>{d}</div>
            ))}
          </div>
          
          <div className="calendar-body-days" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {days.map((day, idx) => {
              const dateStr = day ? `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}` : null;
              const dayEvents = calendarEvents.filter(ev => ev.date === dateStr);
              
              return (
                <div key={idx} className={`calendar-day ${!day ? 'empty' : ''}`} style={{ 
                  minHeight: '120px', background: day ? 'rgba(255,255,255,0.02)' : 'transparent',
                  border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px',
                  display: 'flex', flexDirection: 'column', gap: '5px'
                }}>
                  {day && <span style={{ fontWeight: 700, fontSize: '12px', color: 'var(--text-muted)' }}>{day}</span>}
                  {dayEvents.map(ev => (
                    <div key={ev.id} className={`event-tag ${ev.is_global ? 'global' : 'private'}`} style={{
                      fontSize: '10px', padding: '4px 8px', borderRadius: '4px',
                      background: ev.is_global ? 'rgba(28, 129, 140, 0.2)' : 'rgba(255,255,255,0.05)',
                      borderLeft: `3px solid ${ev.is_global ? 'var(--accent-primary)' : 'var(--text-muted)'}`,
                      color: '#fff', fontWeight: 600
                    }}>
                      {ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-effect animate-scale-up" style={{ width: '400px' }}>
            <div className="modal-header">
              <h3>Programar Nuevo Hito</h3>
              <X onClick={() => setShowModal(false)} style={{ cursor: 'pointer' }} />
            </div>
            <form onSubmit={handleCreateEvent} className="pro-form">
              <div className="form-group-full">
                <label>Título del Evento / Festividad</label>
                <input type="text" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} placeholder="Ej: Aniversario Empresa" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                   <label>Fecha</label>
                   <input type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} required />
                </div>
              </div>
              <div className="form-group-full" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" checked={newEvent.is_global} onChange={e => setNewEvent({...newEvent, is_global: e.target.checked})} />
                <label style={{ margin: 0 }}>Hacer público para toda la empresa</label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>CANCELAR</button>
                <button type="submit" className="btn-primary">GUARDAR EN AGENDA</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
