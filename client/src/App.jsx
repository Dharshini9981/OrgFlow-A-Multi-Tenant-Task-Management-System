import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar     from './components/Navbar';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import Board      from './pages/Board';
import FocusInbox from './pages/FocusInbox';
import AdminPanel from './pages/AdminPanel';
import AuditLog   from './pages/AuditLog';

// Any logged-in user — adds Navbar automatically
const ProtectedLayout = ({ children }) => {
  const { isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return (
    <>
      <Navbar />
      {children}
    </>
  );
};

// Admin only — adds Navbar + blocks non-admins
const AdminLayout = ({ children }) => {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login"     replace />;
  if (!isAdmin)    return <Navigate to="/dashboard" replace />;
  return (
    <>
      <Navbar />
      {children}
    </>
  );
};

function App() {
  const { isLoggedIn } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={!isLoggedIn ? <Login />    : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isLoggedIn ? <Register /> : <Navigate to="/dashboard" />} />

        {/* Protected */}
        <Route path="/dashboard" element={<ProtectedLayout><Dashboard  /></ProtectedLayout>} />
        <Route path="/board"     element={<ProtectedLayout><Board      /></ProtectedLayout>} />
        <Route path="/focus"     element={<ProtectedLayout><FocusInbox /></ProtectedLayout>} />

        {/* Admin only */}
        <Route path="/admin" element={<AdminLayout><AdminPanel /></AdminLayout>} />
        <Route path="/audit" element={<AdminLayout><AuditLog  /></AdminLayout>} />

        {/* Default */}
        <Route path="*" element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;