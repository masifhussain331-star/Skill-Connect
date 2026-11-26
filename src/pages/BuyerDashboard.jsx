import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Star, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, STATUS_COLORS } from '../utils/formatters';
import ServiceCard from '../components/ServiceCard';

export function BuyerOverview() {
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/orders?as=buyer'), api.get('/auth/favorites')])
      .then(([ordRes, favRes]) => {
        setOrders(ordRes.data.orders || []);
        setFavorites(favRes.data.favorites || []);
      })
      .catch(() => {});
  }, []);

  const activeCount = orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status)).length;
  const totalSpent = orders
    .filter((o) => o.status === 'Completed')
    .reduce((sum, o) => sum + (o.price || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Buyer Overview</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Active Orders</span>
            <Clock className="h-4 w-4 text-[#06B6D4]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">{activeCount}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Total Spent</span>
            <ShoppingBag className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">
            {formatCurrency(totalSpent)}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Saved Services</span>
            <Heart className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">{favorites.length}</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Recent Orders</h2>
          <Link to="/buyer/orders" className="text-xs text-[#C4B5FD] hover:underline">
            View all
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-[#A1A1AA]">You have not placed any orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map((ord) => (
              <Link
                key={ord._id}
                to={`/orders/${ord._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#272A3A] bg-[#10121A] p-4 transition hover:border-[#8B5CF6]/50"
              >
                <div>
                  <p className="font-medium text-[#F8FAFC]">{ord.service?.title || ord.orderNumber}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    {ord.orderNumber} · Seller: {ord.seller?.fullName}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                      STATUS_COLORS[ord.status] || ''
                    }`}
                  >
                    {ord.status}
                  </span>
                  <span className="font-display text-sm font-bold text-[#F8FAFC]">
                    {formatCurrency(ord.price)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function BuyerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders?as=buyer')
      .then((res) => setOrders(res.data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">My Orders</h1>
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-[#151823]" />
      ) : orders.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No orders yet.{' '}
          <Link to="/explore" className="text-[#C4B5FD] underline">
            Explore services
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => (
            <Link
              key={ord._id}
              to={`/orders/${ord._id}`}
              className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 transition hover:border-[#8B5CF6]/50"
            >
              <div>
                <p className="font-display text-base font-semibold text-[#F8FAFC]">
                  {ord.service?.title}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {ord.orderNumber} · {formatDate(ord.createdAt)} · Package:{' '}
                  <span className="capitalize">{ord.packageType}</span>
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    STATUS_COLORS[ord.status] || ''
                  }`}
                >
                  {ord.status}
                </span>
                <span className="font-display text-base font-bold text-[#C4B5FD]">
                  {formatCurrency(ord.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function BuyerFavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const { refreshUser } = useAuth();

  const loadFavorites = () => {
    api.get('/auth/favorites').then((res) => setFavorites(res.data.favorites || []));
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleToggle = async (serviceId) => {
    await api.post(`/auth/favorites/${serviceId}`);
    toast.success('Updated favorites');
    loadFavorites();
    refreshUser();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Saved Favorites</h1>
      {favorites.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No favorite services saved yet.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {favorites.map((s) => (
            <ServiceCard key={s._id} service={s} isFavorite onToggleFavorite={handleToggle} />
          ))}
        </div>
      )}
    </div>
  );
}

export function BuyerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    api.get('/reviews?as=buyer').then((res) => setReviews(res.data.reviews || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">My Reviews</h1>
      {reviews.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          You have not submitted any reviews yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev._id} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#F8FAFC]">{rev.service?.title}</p>
                <span className="flex items-center gap-1 text-xs text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {rev.rating}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#A1A1AA]">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BuyerSettingsPage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    country: user?.country || '',
    bio: user?.bio || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile settings updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Account Settings</h1>
      <form onSubmit={handleSave} className="mt-6 max-w-lg space-y-4">
        <div>
          <label className="mb-1 block text-xs text-[#A1A1AA]">Full Name</label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#A1A1AA]">Country</label>
          <input
            type="text"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#A1A1AA]">Bio</label>
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC]"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
