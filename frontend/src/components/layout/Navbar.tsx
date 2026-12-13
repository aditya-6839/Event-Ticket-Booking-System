import { Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, Calendar, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-indigo-600">
          <Ticket className="w-6 h-6" />
          <span>EventPass</span>
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link to="/" className="text-slate-700 hover:text-indigo-600 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Events
            </Link>
            <Link to="/bookings" className="text-slate-700 hover:text-indigo-600">
              My Bookings
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="text-amber-700 hover:text-amber-800 flex items-center gap-1"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </Link>
            )}
            <span className="text-slate-400 hidden sm:inline">|</span>
            <span className="text-slate-600 hidden sm:inline">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-slate-600 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm font-medium">
            <Link to="/login" className="text-slate-700 hover:text-indigo-600 px-3 py-1.5">
              Login
            </Link>
            <Link
              to="/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
