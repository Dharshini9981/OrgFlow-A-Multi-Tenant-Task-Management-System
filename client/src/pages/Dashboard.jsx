import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import useSocket from '../hooks/useSocket';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError]       = useState('');

  const socket = useSocket();

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onCreated = (task) => {
      setTasks(prev => {
        if (prev.some(t => t.id === task.id)) return prev;
        if (!isAdmin && task.created_by !== user.id) return prev;
        return [task, ...prev];
      });
    };

    const onUpdated = (task) => {
      setTasks(prev => prev.map(t => t.id === task.id ? task : t));
    };

    const onDeleted = ({ id }) => {
      setTasks(prev => prev.filter(t => t.id !== id));
    };

    socket.on('task:created', onCreated);
    socket.on('task:updated', onUpdated);
    socket.on('task:deleted', onDeleted);

    return () => {
      socket.off('task:created', onCreated);
      socket.off('task:updated', onUpdated);
      socket.off('task:deleted', onDeleted);
    };
  }, [socket]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (err) {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async ({ title, description }) => {
  setCreating(true);
  try {
    await api.post('/tasks', { title, description });
    // ✅ removed: setTasks(prev => [response.data, ...prev])
    // the socket's task:created event will add it to state
  } catch (err) {
    setError('Failed to create task.');
  } finally {
    setCreating(false);
  }
};

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === taskId ? response.data : t));
    } catch (err) {
      setError('Failed to update task.');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Logged in as <span className="font-medium text-gray-600">{user?.name}</span>
            {' '}·{' '}
            <span className={`font-semibold ${isAdmin ? 'text-blue-600' : 'text-gray-500'}`}>
              {isAdmin ? 'Admin' : 'Member'}
            </span>
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Error banner */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
            <button onClick={() => setError('')} className="ml-3 underline text-xs">Dismiss</button>
          </div>
        )}

        {/* Create task form */}
        <TaskForm onSubmit={handleCreate} loading={creating} />

        {/* Task list */}
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {isAdmin ? 'All Tasks' : 'My Tasks'} ({tasks.length})
          </h2>

          {loading ? (
            <p className="text-sm text-gray-400">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-gray-200 p-8 text-center">
              <p className="text-gray-400 text-sm">No tasks yet. Create your first one above.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                  currentUserId={user?.id}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;