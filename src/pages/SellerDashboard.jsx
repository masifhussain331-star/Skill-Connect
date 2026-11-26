import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DollarSign, Briefcase, Star, Plus, Trash2, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatCurrency, formatDate, STATUS_COLORS } from '../utils/formatters';

export function SellerOverview() {
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/orders?as=seller'),
      api.get('/services/me/listings'),
      api.get('/sellers/me/profile').catch(() => ({ data: { seller: null } })),
    ]).then(([ordRes, srvRes, profRes]) => {
      setOrders(ordRes.data.orders || []);
      setServices(srvRes.data.services || []);
      setProfile(profRes.data.seller);
    });
  }, []);

  const earnings = orders
    .filter((o) => o.status === 'Completed')
    .reduce((sum, o) => sum + (o.sellerEarnings || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Seller Studio</h1>
        <Link
          to="/seller/services/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-4 py-2.5 text-sm font-semibold text-white shadow-glow"
        >
          <Plus className="h-4 w-4" /> Create Service
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Net Earnings</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">
            {formatCurrency(earnings)}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Active Services</span>
            <Briefcase className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">{services.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Seller Rating</span>
            <Star className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">
            {Number(profile?.rating || 5).toFixed(1)}
          </p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-[#F8FAFC]">Incoming Orders</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-[#A1A1AA]">No orders received yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map((ord) => (
              <Link
                key={ord._id}
                to={`/orders/${ord._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#272A3A] bg-[#10121A] p-4 hover:border-[#8B5CF6]"
              >
                <div>
                  <p className="font-medium text-[#F8FAFC]">{ord.service?.title}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    Buyer: {ord.buyer?.fullName} · {ord.orderNumber}
                  </p>
                </div>
                <span className={`rounded-full border px-3 py-0.5 text-xs ${STATUS_COLORS[ord.status]}`}>
                  {ord.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SellerServicesPage() {
  const [services, setServices] = useState([]);

  const load = () => {
    api.get('/services/me/listings').then((res) => setServices(res.data.services || []));
  };
  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await api.delete(`/services/${id}`);
    toast.success('Service deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">My Services</h1>
        <Link
          to="/seller/services/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> New Service
        </Link>
      </div>

      {services.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No services published yet. Create your first 3-tier service!
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <div
              key={s._id}
              className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <p className="font-display text-base font-semibold text-[#F8FAFC]">{s.title}</p>
                <p className="text-xs text-[#A1A1AA]">
                  {s.category} · Starting at {formatCurrency(s.startingPrice)} · {s.orderCount} orders
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/seller/services/edit/${s._id}`}
                  className="rounded-lg border border-[#272A3A] bg-[#10121A] p-2 text-[#C4B5FD] hover:border-[#8B5CF6]"
                >
                  <Edit3 className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(s._id)}
                  className="rounded-lg border border-[#272A3A] bg-[#10121A] p-2 text-rose-400 hover:border-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ServiceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    category: 'Web Development',
    description: '',
    tags: 'react, nodejs',
    basicPrice: 50,
    basicDays: 3,
    standardPrice: 120,
    standardDays: 5,
    premiumPrice: 250,
    premiumDays: 7,
  });

  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data.categories || []));
    if (isEdit) {
      api.get(`/services/${id}`).then(({ data }) => {
        const s = data.service;
        setForm({
          title: s.title,
          category: s.category,
          description: s.description,
          tags: (s.tags || []).join(', '),
          basicPrice: s.packages.basic.price,
          basicDays: s.packages.basic.deliveryTime,
          standardPrice: s.packages.standard.price,
          standardDays: s.packages.standard.deliveryTime,
          premiumPrice: s.packages.premium.price,
          premiumDays: s.packages.premium.deliveryTime,
        });
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      category: form.category,
      description: form.description,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      packages: {
        basic: {
          name: 'Basic',
          description: 'Essential starter package',
          price: Number(form.basicPrice),
          deliveryTime: Number(form.basicDays),
          revisions: 2,
          features: ['Core deliverable', 'Source files'],
        },
        standard: {
          name: 'Standard',
          description: 'Complete professional package',
          price: Number(form.standardPrice),
          deliveryTime: Number(form.standardDays),
          revisions: 4,
          features: ['Core deliverable', 'Source files', 'Priority support'],
        },
        premium: {
          name: 'Premium',
          description: 'Full-scale enterprise solution',
          price: Number(form.premiumPrice),
          deliveryTime: Number(form.premiumDays),
          revisions: 8,
          features: ['All Standard features', 'Consultation', 'Extended support'],
        },
      },
    };

    try {
      if (isEdit) {
        await api.put(`/services/${id}`, payload);
        toast.success('Service updated');
      } else {
        await api.post('/services', payload);
        toast.success('Service created');
      }
      navigate('/seller/services');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">
        {isEdit ? 'Edit Service' : 'Create New Service'}
      </h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <input
          required
          type="text"
          placeholder="Service Title (e.g. I will build a full-stack React & Node.js app)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC]"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC]"
          />
        </div>
        <textarea
          required
          rows={4}
          placeholder="Detailed service description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-4 text-sm text-[#F8FAFC]"
        />

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Basic', pKey: 'basicPrice', dKey: 'basicDays' },
            { label: 'Standard', pKey: 'standardPrice', dKey: 'standardDays' },
            { label: 'Premium', pKey: 'premiumPrice', dKey: 'premiumDays' },
          ].map((tier) => (
            <div key={tier.label} className="rounded-xl border border-[#272A3A] bg-[#10121A] p-4 space-y-2">
              <p className="font-display text-sm font-semibold text-[#C4B5FD]">{tier.label} Tier</p>
              <input
                type="number"
                min={5}
                placeholder="Price ($)"
                value={form[tier.pKey]}
                onChange={(e) => setForm({ ...form, [tier.pKey]: e.target.value })}
                className="w-full rounded-lg border border-[#272A3A] bg-[#08090D] px-3 py-2 text-sm text-[#F8FAFC]"
              />
              <input
                type="number"
                min={1}
                placeholder="Delivery (days)"
                value={form[tier.dKey]}
                onChange={(e) => setForm({ ...form, [tier.dKey]: e.target.value })}
                className="w-full rounded-lg border border-[#272A3A] bg-[#08090D] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white shadow-glow"
        >
          {isEdit ? 'Update Service' : 'Publish Service'}
        </button>
      </form>
    </div>
  );
}

export function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api.get('/orders?as=seller').then((res) => setOrders(res.data.orders || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Seller Orders</h1>
      {orders.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No client orders yet.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => (
            <Link
              key={ord._id}
              to={`/orders/${ord._id}`}
              className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 hover:border-[#8B5CF6]"
            >
              <div>
                <p className="font-semibold text-[#F8FAFC]">{ord.service?.title}</p>
                <p className="text-xs text-[#A1A1AA]">
                  {ord.orderNumber} · Buyer: {ord.buyer?.fullName} · {formatDate(ord.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full border px-3 py-0.5 text-xs ${STATUS_COLORS[ord.status]}`}>
                  {ord.status}
                </span>
                <span className="font-display font-bold text-emerald-400">
                  +{formatCurrency(ord.sellerEarnings)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SellerEarningsPage() {
  const [transactions, setTransactions] = useState([]);
  useEffect(() => {
    api.get('/payments/transactions').then((res) => setTransactions(res.data.transactions || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Earnings & Transactions</h1>
      {transactions.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
          No transactions recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div key={tx._id} className="glass-card flex items-center justify-between rounded-2xl p-4">
              <div>
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  Order {tx.order?.orderNumber || ''}
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  Provider: {tx.provider} · Status: {tx.status}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-emerald-400">
                  {formatCurrency(tx.netAmount)}
                </p>
                <p className="text-[11px] text-[#A1A1AA]">
                  Fee: {formatCurrency(tx.commission)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SellerSettingsPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    professionalTitle: '',
    skillCategory: 'Web Development',
    skills: '',
    bio: '',
    country: '',
    hourlyRate: 40,
    availabilityStatus: 'Available',
  });

  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data.categories || []));
    api
      .get('/sellers/me/profile')
      .then(({ data }) => {
        const s = data.seller;
        setForm({
          professionalTitle: s.professionalTitle || '',
          skillCategory: s.skillCategory || 'Web Development',
          skills: (s.skills || []).join(', '),
          bio: s.bio || '',
          country: s.country || '',
          hourlyRate: s.hourlyRate || 40,
          availabilityStatus: s.availabilityStatus || 'Available',
        });
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/sellers/me/profile', {
        ...form,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success('Seller profile updated');
    } catch {
      toast.error('Failed to save seller profile');
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Seller Profile & Availability</h1>
      <form onSubmit={handleSave} className="mt-6 max-w-xl space-y-4">
        <input
          required
          type="text"
          placeholder="Professional Title"
          value={form.professionalTitle}
          onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <select
            value={form.skillCategory}
            onChange={(e) => setForm({ ...form, skillCategory: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          >
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
            <option value="On Vacation">On Vacation</option>
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="number"
            min={5}
            placeholder="Hourly Rate ($)"
            value={form.hourlyRate}
            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          />
          <input
            type="text"
            placeholder="Country"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
          />
        </div>
        <input
          type="text"
          placeholder="Skills (comma separated)"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
        />
        <textarea
          rows={4}
          placeholder="Professional Biography"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC]"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Save Seller Profile
        </button>
      </form>
    </div>
  );
}

export function SellerPortfolioPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', projectUrl: '' });

  useEffect(() => {
    api
      .get('/sellers/me/profile')
      .then(({ data }) => setItems(data.seller?.portfolioItems || []))
      .catch(() => {});
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const updated = [...items, form];
    try {
      await api.put('/sellers/me/profile', { portfolioItems: updated });
      setItems(updated);
      setForm({ title: '', description: '', projectUrl: '' });
      toast.success('Portfolio item added');
    } catch {
      toast.error('Failed to add portfolio item');
    }
  };

  const handleRemove = async (idx) => {
    const updated = items.filter((_, i) => i !== idx);
    await api.put('/sellers/me/profile', { portfolioItems: updated });
    setItems(updated);
    toast.success('Portfolio item removed');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Seller Portfolio</h1>
      <form onSubmit={handleAdd} className="glass-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-[#C4B5FD]">Add Project Showcase</h2>
        <input
          required
          type="text"
          placeholder="Project Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
        />
        <textarea
          rows={3}
          placeholder="Project Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC]"
        />
        <input
          type="url"
          placeholder="Project URL (optional)"
          value={form.projectUrl}
          onChange={(e) => setForm({ ...form, projectUrl: e.target.value })}
          className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Add Portfolio Item
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div key={idx} className="glass-card flex flex-col justify-between rounded-2xl p-5">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F8FAFC]">{item.title}</h3>
              <p className="mt-1 text-xs text-[#A1A1AA]">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="mt-4 self-start text-xs text-rose-400 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
