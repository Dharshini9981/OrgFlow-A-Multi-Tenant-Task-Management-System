import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();           // clears AuthContext state + localStorage
    navigate('/login'); // redirect to login page
  };

  // Base style for all nav links
  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg
     ${isActive
       ? 'bg-blue-100 text-blue-600'
       : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
     }`;

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">

      {/* Left — brand */}
      <div className="flex items-center gap-1.5">
        <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white text-xs font-black">OF</span>
        </div>
        <span className="font-bold text-gray-800 text-lg tracking-tight">OrgFlow</span>
      </div>

      {/* Middle — nav links */}
      <div className="flex items-center gap-1">
        <NavLink to="/dashboard" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/board" className={linkClass}>
          Board
        </NavLink>

        <NavLink to="/focus" className={linkClass}>
          🎯 Focus
        </NavLink>

        {/* Admin-only links */}
        {isAdmin && (
          <>
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
            <NavLink to="/audit" className={linkClass}>
              Audit Log
            </NavLink>
          </>
        )}
      </div>

      {/* Right — user info + logout */}
      <div className="flex items-center gap-3">

        {/* User pill */}
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5">
          {/* Avatar */}
          <div className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-medium text-gray-700">{user?.name}</span>
          <span className={`text-xs font-semibold
            ${isAdmin ? 'text-blue-500' : 'text-gray-400'}`}>
            · {isAdmin ? 'Admin' : 'Member'}
          </span>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors px-2 py-1.5 rounded-lg hover:bg-red-50"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;