import { createContext, useContext, useState, useEffect } from 'react';

// Step 1 — create the notice board (empty context)
const AuthContext = createContext(null);

// Step 2 — the Provider component that wraps the whole app
// It holds the actual state and exposes it to everyone
export const AuthProvider = ({ children }) => {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // prevents flash of wrong UI on refresh

  // On first load — check if a token + user already exist in localStorage
  // This is what keeps you logged in after a page refresh
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser  = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    setLoading(false); // done checking — render the app
  }, []);

  // Called after successful login or register
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    // Persist to localStorage so refresh doesn't log you out
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Called when user clicks logout
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // What we pin on the notice board — available to every component
  const value = {
    user,       // { id, name, role, org_id }
    token,
    login,      // function to call after successful auth
    logout,     // function to call on logout
    isAdmin: user?.role === 'admin',  // convenient boolean
    isLoggedIn: !!user,               // true if user exists
  };

  // Don't render children until we've checked localStorage
  // Without this, components flash as "logged out" for a split second on refresh
  if (loading) return null;

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Step 3 — custom hook so components don't import two things
// Instead of: import { useContext, AuthContext } everywhere
// They just do: import { useAuth } from '../context/AuthContext'
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};

export default AuthContext;