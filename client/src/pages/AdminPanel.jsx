import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminPanel = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  // Invite form state
  const [showInvite, setShowInvite]     = useState(false);
  const [inviteName, setInviteName]     = useState('');
  const [inviteEmail, setInviteEmail]   = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteLoading, setInviteLoading]   = useState(false);

  // Track which user's role is being updated
  const [updatingRole, setUpdatingRole] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    setUpdatingRole(targetUser.id);
    setError('');
    setSuccess('');

    try {
      const response = await api.put(`/users/${targetUser.id}/role`, { role: newRole });
      // Update just that user's row in state
      setUsers(prev =>
        prev.map(u => u.id === targetUser.id ? response.data.user : u)
      );
      setSuccess(`${targetUser.name} is now ${newRole === 'admin' ? 'an Admin' : 'a Member'}.`);
      setTimeout(() => setSuccess(''), 3000); // auto-dismiss after 3s
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update role.');
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/users/invite', {
        name:     inviteName,
        email:    inviteEmail,
        password: invitePassword,
      });
      // Add new user to the list
      setUsers(prev => [...prev, response.data.user]);
      setSuccess(`${inviteName} has been added to your organisation.`);
      setTimeout(() => setSuccess(''), 3000);

      // Reset form + close panel
      setInviteName('');
      setInviteEmail('');
      setInvitePassword('');
      setShowInvite(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to invite user.');
    } finally {
      setInviteLoading(false);
    }
  };

  const adminCount  = users.filter(u => u.role === 'admin').length;
  const memberCount = users.filter(u => u.role === 'member').length;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Manage members of your organisation
          </p>
        </div>

        {/* Invite button */}
        <button
          onClick={() => setShowInvite(prev => !prev)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {showInvite ? 'Cancel' : '+ Invite Member'}
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-5">

        {/* Success banner */}
        {success && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
            <button onClick={() => setError('')} className="ml-3 underline text-xs">Dismiss</button>
          </div>
        )}

        {/* Invite form — collapsible */}
        {showInvite && (
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-5">
            <h2 className="font-semibold text-gray-700 text-sm mb-4">Invite New Member</h2>

            <form onSubmit={handleInvite} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
                  <input
                    type="text"
                    value={inviteName}
                    onChange={e => setInviteName(e.target.value)}
                    required
                    placeholder="Priya"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    required
                    placeholder="priya@acme.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  value={invitePassword}
                  onChange={e => setInvitePassword(e.target.value)}
                  required
                  placeholder="They can change this later"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={inviteLoading}
                className="self-start bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                {inviteLoading ? 'Adding...' : 'Add Member'}
              </button>
            </form>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Members', value: users.length, colour: 'text-gray-700' },
            { label: 'Admins',        value: adminCount,   colour: 'text-blue-600'  },
            { label: 'Members',       value: memberCount,  colour: 'text-gray-500'  },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
              <p className={`text-2xl font-bold ${stat.colour}`}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Users table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-600">Organisation Members</h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Loading members...</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {users.map(u => {
                const isCurrentUser = u.id === currentUser.id;
                const isUpdating    = updatingRole === u.id;

                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                  >
                    {/* Left — avatar + name + email */}
                    <div className="flex items-center gap-3">
                      {/* Avatar — initials */}
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
                        {u.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {u.name}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs font-normal text-gray-400">(you)</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>

                    {/* Right — role badge + action button */}
                    <div className="flex items-center gap-3">

                      {/* Current role badge */}
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
                        ${u.role === 'admin'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-500'
                        }`}>
                        {u.role === 'admin' ? 'Admin' : 'Member'}
                      </span>

                      {/* Promote / Demote button */}
                      {isCurrentUser ? (
                        // Can't change your own role
                        <span className="text-xs text-gray-300 w-20 text-center">—</span>
                      ) : isUpdating ? (
                        <span className="text-xs text-gray-400 w-20 text-center">Updating...</span>
                      ) : u.role === 'member' ? (
                        <button
                          onClick={() => handleRoleChange(u, 'admin')}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 px-3 py-1 rounded-lg transition-colors w-20"
                        >
                          Promote
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRoleChange(u, 'member')}
                          className="text-xs font-semibold text-orange-500 hover:text-orange-600 border border-orange-200 hover:border-orange-300 px-3 py-1 rounded-lg transition-colors w-20"
                        >
                          Demote
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;