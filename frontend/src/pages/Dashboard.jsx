import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Plus, Edit2, Trash2, CheckSquare } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'TODO' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks');
      setTasks(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const openModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setFormData({ 
        title: task.title, 
        description: task.description || '', 
        status: task.status 
      });
    } else {
      setEditingTask(null);
      setFormData({ title: '', description: '', status: 'TODO' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      if (editingTask) {
        const response = await api.patch(`/tasks/${editingTask.id}`, formData);
        setTasks(tasks.map(t => t.id === editingTask.id ? response.data : t));
      } else {
        const response = await api.post('/tasks', formData);
        setTasks([response.data, ...tasks]);
      }
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'TODO': return <span className="badge badge-todo">To Do</span>;
      case 'IN_PROGRESS': return <span className="badge badge-in_progress">In Progress</span>;
      case 'DONE': return <span className="badge badge-done">Done</span>;
      default: return null;
    }
  };

  if (loading) {
    return <div className="loader-center"><div className="loader"></div></div>;
  }

  return (
    <div className="main-content">
      <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            {user?.role === 'ADMIN' ? 'All Tasks Overview' : 'Your Tasks'}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Manage and track your progress efficiently.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> New Task
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {tasks.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
            <CheckSquare size={32} color="var(--text-secondary)" />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No tasks found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {user?.role === 'ADMIN' ? 'There are no tasks in the system yet.' : "You haven't created any tasks yet."}
          </p>
          <button className="btn btn-primary" onClick={() => openModal()}>
            Create your first task
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {tasks.map(task => (
            <div key={task.id} className="glass-panel task-card">
              <div className="task-header">
                <div>
                  <h3 className="task-title">{task.title}</h3>
                  {getStatusBadge(task.status)}
                </div>
              </div>
              
              <p className="task-desc">{task.description || 'No description provided.'}</p>
              
              <div className="task-footer">
                <div>
                  {user?.role === 'ADMIN' && task.user ? (
                    <span>By: {task.user.name}</span>
                  ) : (
                    <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                  )}
                </div>
                <div className="task-actions">
                  <button className="icon-btn edit" onClick={() => openModal(task)} aria-label="Edit task">
                    <Edit2 size={16} />
                  </button>
                  <button className="icon-btn delete" onClick={() => handleDelete(task.id)} aria-label="Delete task">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Task title"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea 
                  className="form-control" 
                  rows="4"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Elaborate on details..."
                ></textarea>
              </div>
              
              <div className="form-group">
                <label className="form-label">Status</label>
                <select 
                  className="form-control"
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <div className="loader"></div> : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
