import React, { useState } from 'react';
import { Layout, Plus, Clock, User, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useData } from '../DataContext';

export function ProjectManager() {
  const { projectTasks, employees, fetchData, API_URL, getHeaders, showToast } = useData();
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO', assigned_to: '', due_date: '' });

  const columns = [
    { id: 'TODO', label: 'PENDIENTES', color: 'var(--text-muted)' },
    { id: 'IN_PROGRESS', label: 'EN PROGRESO', color: 'var(--accent-primary)' },
    { id: 'DONE', label: 'COMPLETADOS', color: 'var(--accent-positive)' }
  ];

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/project-tasks/${taskId}/`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        showToast("Estado de tarea actualizado");
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newTask };
      if (!payload.assigned_to) delete payload.assigned_to;
      
      const res = await fetch(`${API_URL}/project-tasks/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Tarea asignada correctamente");
        setShowModal(false);
        setNewTask({ title: '', description: '', status: 'TODO', assigned_to: '', due_date: '' });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="project-manager animate-fade-in">
      <header className="top-bar glass-effect">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Layout size={20} color="var(--accent-primary)" />
          <h2 style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800 }}>Planificación de Proyectos (Kanban)</h2>
        </div>
        
        <button className="btn-primary" style={{ marginLeft: 'auto' }} onClick={() => setShowModal(true)}>
          <Plus size={16} /> NUEVA TAREA
        </button>
      </header>

      <div className="content-padding" style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 120px)', overflowX: 'auto' }}>
        {columns.map(col => (
          <div key={col.id} className="kanban-column glass-effect" style={{ 
            minWidth: '350px', flex: 1, borderRadius: '16px', display: 'flex', flexDirection: 'column',
            background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)'
          }}>
            <div className="column-header" style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '12px', fontWeight: 800, color: col.color, letterSpacing: '2px' }}>{col.label}</h3>
              <span className="count-badge" style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px', fontSize: '10px' }}>
                {projectTasks.filter(t => t.status === col.id).length}
              </span>
            </div>
            
            <div className="column-body" style={{ padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {projectTasks.filter(t => t.status === col.id).map(task => (
                <div key={task.id} className="task-card glass-effect" style={{ 
                  padding: '15px', borderRadius: '12px', border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.03)', position: 'relative'
                }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>{task.title}</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px', lineHeight: 1.4 }}>{task.description}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="avatar-mini" style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700 }}>
                        {task.assignee_name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{task.assignee_name || 'Sin asignar'}</span>
                    </div>
                    {task.due_date && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--accent-primary)' }}>
                        <Clock size={12} /> {task.due_date}
                      </div>
                    )}
                  </div>
                  
                  <div className="task-actions" style={{ marginTop: '15px', display: 'flex', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    {col.id !== 'TODO' && (
                      <button onClick={() => handleUpdateStatus(task.id, 'TODO')} style={{ all: 'unset', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '10px' }}>Mover a Inicio</button>
                    )}
                    {col.id !== 'IN_PROGRESS' && (
                      <button onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')} style={{ all: 'unset', cursor: 'pointer', color: 'var(--accent-primary)', fontSize: '10px' }}>En Proceso</button>
                    )}
                    {col.id !== 'DONE' && (
                      <button onClick={() => handleUpdateStatus(task.id, 'DONE')} style={{ all: 'unset', cursor: 'pointer', color: 'var(--accent-positive)', fontSize: '10px' }}>Completar</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-effect animate-scale-up" style={{ width: '450px' }}>
            <div className="modal-header">
              <h3>Asignar Nueva Planificación</h3>
              <X onClick={() => setShowModal(false)} style={{ cursor: 'pointer' }} />
            </div>
            <form onSubmit={handleCreateTask} className="pro-form">
              <div className="form-group-full">
                <label>Título de la Actividad</label>
                <input type="text" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="Ej: Inventario General Bodega A" required />
              </div>
              <div className="form-group-full">
                <label>Instrucciones / Descripción</label>
                <textarea value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} placeholder="Detalle las metas del proyecto..." style={{ minHeight: '80px' }} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Asignar a Colaborador</label>
                  <select value={newTask.assigned_to} onChange={e => setNewTask({...newTask, assigned_to: e.target.value})}>
                    <option value="">Seleccionar empleado...</option>
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.username}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Fecha de Entrega</label>
                  <input type="date" value={newTask.due_date} onChange={e => setNewTask({...newTask, due_date: e.target.value})} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>CANCELAR</button>
                <button type="submit" className="btn-primary">DESPLEGAR TAREA</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
