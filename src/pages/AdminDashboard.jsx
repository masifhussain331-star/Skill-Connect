import { useEffect, useState } from 'react';
import { Users, Briefcase, ShoppingBag, DollarSign, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';

export function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/overview').then((res) => setStats(res.data.stats));
  }, []);

  if (!stats) {
    return <div className="h-48 animate-pulse rounded-2xl bg-[#151823]" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Admin Command Center</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: Users },
          { label: 'Seller Profiles', value: stats.totalSellers, icon: Briefcase },
          { label: 'Total Services', value: stats.totalServices, icon: ShoppingBag },
          { label: 'Gross Volume', value: formatCurrency(stats.grossVolume), icon: DollarSign },
          { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
          { label: 'Completed Orders', value: stats.completedOrders, icon: ShoppingBag },
          {
            label: 'Platform Commission',
            value: formatCurrency(stats.platformCommission),
            icon: DollarSign,
          },
          { label: 'Open Reports', value: stats.openReports, icon: ShieldAlert },
        ].map((card) => (
          <div key={card.label} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>{card.label}</span>
              <card.icon className="h-4 w-4 text-[#8B5CF6]" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const load = () => api.get('/admin/users').then((res) => setUsers(res.data.users || []));
  useEffect(load, []);

  const toggleSuspend = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/suspend`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Manage Users</h1>
      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u._id}
            className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div>
              <p className="font-semibold text-[#F8FAFC]">
                {u.fullName} <span className="text-xs text-[#A1A1AA]">(@{u.username})</span>
              </p>
              <p className="text-xs text-[#A1A1AA]">
                {u.email} · Role: <span className="uppercase text-[#C4B5FD]">{u.role}</span> ·{' '}
                {u.country}
              </p>
            </div>
            {u.role !== 'admin' && (
              <button
                type="button"
                onClick={() => toggleSuspend(u._id)}
                className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                  u.isSuspended
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {u.isSuspended ? 'Reactivate' : 'Suspend'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api.get('/admin/orders').then((res) => setOrders(res.data.orders || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">All Marketplace Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o._id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <p className="font-semibold text-[#F8FAFC]">
                {o.orderNumber} — {o.service?.title}
              </p>
              <p className="text-xs text-[#A1A1AA]">
                Buyer: {o.buyer?.fullName} → Seller: {o.seller?.fullName}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display font-bold text-[#C4B5FD]">{formatCurrency(o.price)}</p>
              <p className="text-xs text-[#A1A1AA]">{o.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const [commissionPercent, setCommissionPercent] = useState(10);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => {
      if (data.settings) {
        setCommissionPercent(data.settings.commissionPercent ?? 10);
        setMaintenanceMode(Boolean(data.settings.maintenanceMode));
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.put('/admin/settings', { commissionPercent, maintenanceMode });
    toast.success('Platform settings saved');
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Platform Settings</h1>
      <form onSubmit={handleSave} className="mt-6 max-w-md space-y-4">
        <div>
          <label className="mb-1 block text-xs text-[#A1A1AA]">Platform Commission (%)</label>
          <input
            type="number"
            min={0}
            max={50}
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm text-[#F8FAFC]">
          <input
            type="checkbox"
            checked={maintenanceMode}
            onChange={(e) => setMaintenanceMode(e.target.checked)}
          />
          Maintenance Mode
        </label>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}

export function AdminSellersPage() {
  const [sellers, setSellers] = useState([]);
  const load = () => api.get('/admin/sellers').then((res) => setSellers(res.data.sellers || []));
  useEffect(load, []);

  const toggleVerify = async (id) => {
    const { data } = await api.patch(`/admin/sellers/${id}/verify`);
    toast.success(data.message);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Manage Sellers</h1>
      <div className="space-y-3">
        {sellers.map((s) => (
          <div
            key={s._id}
            className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div>
              <p className="font-semibold text-[#F8FAFC]">
                {s.fullName} <span className="text-xs text-[#06B6D4]">({s.sellerId})</span>
              </p>
              <p className="text-xs text-[#A1A1AA]">
                {s.skillCategory} · {s.country} · {formatCurrency(s.hourlyRate)}/hr
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleVerify(s._id)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                s.isVerified
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {s.isVerified ? 'Verified' : 'Verify Seller'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const load = () => api.get('/admin/services').then((res) => setServices(res.data.services || []));
  useEffect(load, []);

  const toggleActive = async (id) => {
    const { data } = await api.patch(`/admin/services/${id}/toggle`);
    toast.success(data.message);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Manage Services</h1>
      <div className="space-y-3">
        {services.map((srv) => (
          <div
            key={srv._id}
            className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div>
              <p className="font-semibold text-[#F8FAFC]">{srv.title}</p>
              <p className="text-xs text-[#A1A1AA]">
                {srv.category} · Seller: {srv.sellerProfile?.fullName || 'N/A'} ·{' '}
                {formatCurrency(srv.startingPrice)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleActive(srv._id)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                srv.isActive
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {srv.isActive ? 'Active' : 'Disabled'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data.categories || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Manage Categories (30)</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <div key={c.slug} className="glass-card flex items-center justify-between rounded-2xl p-4">
            <div>
              <p className="font-semibold text-[#F8FAFC]">{c.name}</p>
              <p className="text-xs text-[#A1A1AA]">{c.slug}</p>
            </div>
            <span className="rounded-lg bg-[#1B2030] px-3 py-1 text-xs font-semibold text-[#06B6D4]">
              {c.serviceCount} services
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const load = () => api.get('/admin/reviews').then((res) => setReviews(res.data.reviews || []));
  useEffect(load, []);

  const removeReview = async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    toast.success('Review removed');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Manage Reviews</h1>
      {reviews.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
            >
              <div>
                <p className="font-semibold text-[#F8FAFC]">
                  {r.service?.title} ({r.rating}/5)
                </p>
                <p className="text-xs text-[#A1A1AA]">{r.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => removeReview(r._id)}
                className="rounded-xl bg-rose-500/20 px-4 py-1.5 text-xs font-semibold text-rose-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
