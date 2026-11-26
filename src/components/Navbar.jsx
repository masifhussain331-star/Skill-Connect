import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'seller'
      ? '/seller/dashboard'
      : '/buyer/dashboard';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-[#C4B5FD]' : 'text-[#A1A1AA] hover:text-[#F8FAFC]'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#272A3A]/80 bg-[#08090D]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] shadow-glow transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
              Skill <span className="text-[#C4B5FD]">Connect</span>
            </span>
            <p className="hidden text-[10px] tracking-wider text-[#A1A1AA] sm:block">
              Connect Skills. Create Opportunities.
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore Services
          </NavLink>
          <NavLink to="/talent" className={navLinkClass}>
            Find Talent
          </NavLink>
          <NavLink to="/categories" className={navLinkClass}>
            Categories
          </NavLink>
          <NavLink
            to={user ? '/seller/dashboard' : '/register?role=seller'}
            className={navLinkClass}
          >
            Become a Seller
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#272A3A] bg-[#10121A] text-[#A1A1AA] transition hover:border-[#8B5CF6]/50 hover:text-[#F8FAFC]"
          >
            <Search className="h-4 w-4" />
          </button>

          {!user ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#F8FAFC] transition hover:bg-[#151823]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 rounded-xl border border-[#272A3A] bg-[#151823] px-2.5 py-1.5 text-sm transition hover:border-[#8B5CF6]/50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-xs font-bold text-white">
                  {getInitials(user.fullName)}
                </div>
                <span className="hidden max-w-[110px] truncate font-medium text-[#F8FAFC] sm:block">
                  {user.fullName}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#272A3A] bg-[#151823] p-2 shadow-luxury">
                  <div className="border-b border-[#272A3A] px-3 py-2">
                    <p className="truncate text-sm font-semibold text-[#F8FAFC]">{user.fullName}</p>
                    <p className="truncate text-xs text-[#A1A1AA]">@{user.username}</p>
                  </div>
                  <Link
                    to={dashboardPath}
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#A1A1AA] transition hover:bg-[#1B2030] hover:text-[#F8FAFC]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#8B5CF6]" />
                    Dashboard
                  </Link>
                  {(user.role === 'both' || user.role === 'seller') && (
                    <Link
                      to="/seller/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#A1A1AA] transition hover:bg-[#1B2030] hover:text-[#F8FAFC]"
                    >
                      <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                      Seller Studio
                    </Link>
                  )}
                  <Link
                    to="/messages"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#A1A1AA] transition hover:bg-[#1B2030] hover:text-[#F8FAFC]"
                  >
                    <MessageSquare className="h-4 w-4 text-[#C4B5FD]" />
                    Messages
                  </Link>
                  <Link
                    to="/buyer/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#A1A1AA] transition hover:bg-[#1B2030] hover:text-[#F8FAFC]"
                  >
                    <User className="h-4 w-4 text-[#A1A1AA]" />
                    Profile Settings
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#C4B5FD] transition hover:bg-[#1B2030]"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-400 transition hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#272A3A] bg-[#10121A] text-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#272A3A] bg-[#10121A] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-3xl gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, services, or seller names..."
              className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2 text-sm text-[#F8FAFC] placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-xl bg-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#272A3A] bg-[#10121A] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#F8FAFC]">
              Home
            </Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#A1A1AA]">
              Explore Services
            </Link>
            <Link to="/talent" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#A1A1AA]">
              Find Talent
            </Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#A1A1AA]">
              Categories
            </Link>
            <Link
              to={user ? '/seller/dashboard' : '/register?role=seller'}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-[#A1A1AA]"
            >
              Become a Seller
            </Link>
            {!user && (
              <div className="mt-2 flex gap-2 border-t border-[#272A3A] pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[#272A3A] py-2 text-center text-sm font-medium text-[#F8FAFC]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] py-2 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
