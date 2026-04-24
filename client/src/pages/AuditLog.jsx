import { useState, useEffect } from 'react';
import api from '../api/axios';

const actionStyles = {
  created: 'bg-green-100 text-green-700',
  updated: 'bg-blue-100  text-blue-700',
  deleted: 'bg-red-100   text-red-600',
};

// Format ISO timestamp → "Apr 23, 2026 · 14:32"
const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day:   'numeric',
    month: 'short',
    year:  'numeric',
  }) + ' · ' + d.toLocaleTimeString('en-IN', {
    hour:   '2-digit',
    minute: '2-digit',
  });
};

const AuditLog = () => {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/tasks/audit');
      setLogs(response.data);
    } catch (err) {
      setError('Failed to load audit log.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-800">Audit Log</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          Full history of every task action in your organisation
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-4">

        {/* Error */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col gap-3">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse">
                <div className="h-3 bg-gray-200 rounded w-1/4 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-3/4" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && logs.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
            <p className="text-gray-400 text-sm">No activity yet. Create, update, or delete a task to see logs here.</p>
          </div>
        )}

        {/* Log count */}
        {!loading && logs.length > 0 && (
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'} — newest first
          </p>
        )}

        {/* Log entries — timeline style */}
        {!loading && logs.length > 0 && (
          <div className="flex flex-col gap-3">
            {logs.map((log, index) => (
              <div
                key={log.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4 flex items-start gap-4"
              >
                {/* Timeline index number */}
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-100 text-gray-400 text-xs font-bold flex items-center justify-center mt-0.5">
                  {index + 1}
                </span>

                <div className="flex-1 flex flex-col gap-1.5">

                  {/* Top row — action badge + user name */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${actionStyles[log.action]}`}>
                      {log.action}
                    </span>
                    <span className="text-sm font-semibold text-gray-700">
                      {log.user_name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDate(log.created_at)}
                    </span>
                  </div>

                  {/* Task title from changes snapshot */}
                  {log.changes?.title && (
                    <p className="text-sm text-gray-600">
                      Task: <span className="font-medium text-gray-800">"{log.changes.title}"</span>
                    </p>
                  )}

                  {/* Show what changed for updates */}
                  {log.action === 'updated' && log.changes?.status && (
                    <p className="text-xs text-gray-400">
                      Status → <span className="font-medium text-gray-600">{log.changes.status.replace('_', ' ')}</span>
                      {log.changes?.priority && (
                        <> · Priority → <span className="font-medium text-gray-600">{log.changes.priority}</span></>
                      )}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLog;