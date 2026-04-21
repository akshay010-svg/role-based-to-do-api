import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Shield } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <div style={{ 
          background: 'var(--accent-primary)', 
          padding: '0.4rem', 
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)'
        }}>
          <LayoutDashboard size={20} color="white" />
        </div>
        TaskFlow
        {user?.role === 'ADMIN' && (
          <span style={{ 
            fontSize: '0.7rem', 
            background: 'var(--danger)', 
            padding: '0.1rem 0.4rem', 
            borderRadius: '99px',
            marginLeft: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.2rem'
          }}>
            <Shield size={10} /> ADMIN
          </span>
        )}
      </Link>

      <div className="nav-links">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="nav-link text-sm">Dashboard</Link>
            <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }}></div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Hi, {user?.name?.split(' ')[0]}
            </span>
            <button 
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
            >
              <LogOut size={14} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Sign In</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
