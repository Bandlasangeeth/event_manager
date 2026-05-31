import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Shield, Home } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const isActive = (path: string) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">⚡ EventFlow</Link>

        <div className="nav-links" style={{ display: 'flex' }}>
          <Link to="/" className={isActive('/')}><Home size={15} /> Events</Link>
          {user && (
            <Link to="/dashboard" className={isActive('/dashboard')}>
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className={isActive('/admin')}>
              <Shield size={15} /> Admin
            </Link>
          )}

          {user ? (
            <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ marginLeft: '0.5rem' }}>
              <LogOut size={15} /> Logout
            </button>
          ) : (
            <>
              <Link to="/login" className={isActive('/login')}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: '0.25rem' }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
