import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PriorityBadge from '../components/PriorityBadge';

const statusColours = {
  todo:        'bg-gray-100 text-gray-500',
  in_progress: 'bg-blue-100 text-blue-600',
  done:        'bg-green-100 text-green-600',
};

const statusLabels = {
  todo:        'To Do',
  in_progress: 'In Progress',
  done:        'Done',
};

const FocusInbox = () => {
  const { user, isAdmin }   = useAuth();
  const [tasks, setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [updating, setUpdating] = useState(null); // track which task is being updated

  useEffect(() => {
    fetchFocusTasks();
  }, []);

  const fetchFocusTasks = async () => {
    try {
      const response = await api.get('/tasks/focus');
      setTasks(response.data);
    } catch (err) {
      setError('Failed to load focus tasks.');
    } finally {
      setLoading(false);
    }
  };

  // Mark a task as done directly from this view
  const handleMarkDone = async (taskId) => {
    setUpdating(taskId);
    try {
      await api.put(`/tasks/${taskId}`, { status: 'done' });
      // Remove from focus list — it's done, no longer needs attention
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (err) {
      setError('Failed to update task.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-800">Today's Focus</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          Your top {isAdmin ? "org-wide" : ""} high-priority tasks that need attention now
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-4">

        {/* Error banner */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && tasks.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
            {/* Big checkmark */}
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-700 text-lg">You're all caught up!</h3>
            <p className="text-gray-400 text-sm mt-1">
              No high-priority tasks pending. Enjoy the calm.
            </p>
          </div>
        )}

        {/* Focus task cards */}
        {!loading && tasks.length > 0 && (
          <>
            {/* Count indicator */}
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-red-500 uppercase tracking-wide">
                {tasks.length} urgent {tasks.length === 1 ? 'task' : 'tasks'} need your attention
              </span>
            </div>

            {tasks.map((task, index) => (
              <div
                key={task.id}
                className="bg-white rounded-xl shadow-sm border border-red-100 p-5 flex flex-col gap-3"
              >
                {/* Rank number + title + badge */}
                <div className="flex items-start gap-3">
                  {/* Rank pill */}
                  <span className="flex-shrink-0 w-7 h-7 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {index + 1}
                  </span>

                  <div className="flex-1 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-800 text-sm leading-snug">
                      {task.title}
                    </h3>
                    <PriorityBadge priority={task.priority} />
                  </div>
                </div>

                {/* Description */}
                {task.description && (
                  <p className="text-xs text-gray-500 leading-relaxed pl-10">
                    {task.description}
                  </p>
                )}

                {/* Bottom row — status + mark done button */}
                <div className="flex items-center justify-between pl-10">
                  <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusColours[task.status]}`}>
                    {statusLabels[task.status]}
                  </span>

                  <button
                    onClick={() => handleMarkDone(task.id)}
                    disabled={updating === task.id}
                    className="text-xs font-semibold text-green-600 hover:text-green-700 disabled:opacity-50 border border-green-200 hover:border-green-300 px-3 py-1 rounded-lg transition-colors"
                  >
                    {updating === task.id ? 'Marking...' : '✓ Mark as Done'}
                  </button>
                </div>
              </div>
            ))}

            {/* Footer note */}
            <p className="text-center text-xs text-gray-400 mt-2">
              Showing top {tasks.length} of your high-priority tasks · Mark done to clear them
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default FocusInbox;