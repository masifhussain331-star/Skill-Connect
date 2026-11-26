import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function DashboardLayout({ title, links }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F8FAFC]">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="glass-card rounded-2xl p-4">
            <div className="mb-4 border-b border-[#272A3A] pb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                {title}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-[#F8FAFC]">{user?.fullName}</p>
            </div>
            <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-gradient-to-r from-[#8B5CF6]/20 to-[#06B6D4]/10 text-[#C4B5FD] border border-[#8B5CF6]/30'
                          : 'text-[#A1A1AA] hover:bg-[#1B2030] hover:text-[#F8FAFC]'
                      }`
                    }
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-[#272A3A] pt-3">
              <Link
                to="/explore"
                className="block rounded-xl bg-[#10121A] px-3.5 py-2 text-center text-xs font-medium text-[#A1A1AA] transition hover:text-[#F8FAFC]"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
