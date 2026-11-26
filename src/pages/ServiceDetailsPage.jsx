import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Clock,
  RefreshCw,
  Check,
  Heart,
  MessageSquare,
  BadgeCheck,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedTier, setSelectedTier] = useState('basic');
  const [requirements, setRequirements] = useState('');
  const [paymentProvider, setPaymentProvider] = useState('manual');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/services/${id}`)
      .then((res) => {
        setService(res.data.service);
        setReviews(res.data.reviews || []);
      })
      .catch(() => toast.error('Service not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-[#151823]" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Service not found</h1>
        <Link to="/explore" className="mt-4 inline-block text-sm text-[#C4B5FD] hover:underline">
          Back to Explore Services
        </Link>
      </div>
    );
  }

  const seller = service.sellerProfile || {};
  const pkg = service.packages?.[selectedTier] || service.packages?.basic;
  const isFav = user?.favorites?.includes(service._id);

  const handleToggleFavorite = async () => {
    if (!user) return toast.error('Please login to save favorites');
    try {
      const { data } = await api.post(`/auth/favorites/${service._id}`);
      toast.success(data.isFavorite ? 'Saved to favorites' : 'Removed from favorites');
      refreshUser();
    } catch {
      toast.error('Failed to update favorites');
    }
  };

  const handleContactSeller = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/messages/conversations', {
        recipientId: service.seller,
      });
      navigate(`/messages?c=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start conversation');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setPlacingOrder(true);
    try {
      const { data } = await api.post('/orders', {
        serviceId: service._id,
        packageType: selectedTier,
        requirements,
        paymentProvider,
      });
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Details */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
                {service.category}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-amber-400">
                <Star className="h-4 w-4 fill-amber-400" />
                {Number(service.rating || 5).toFixed(1)} ({service.reviewCount || 0} reviews)
              </span>
              <span className="text-xs text-[#A1A1AA]">{service.orderCount || 0} orders</span>
            </div>

            <h1 className="font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              {service.title}
            </h1>
          </div>

          {/* Seller Card */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <Link to={`/seller/${seller.username}`} className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] font-display text-base font-bold text-white">
                {getInitials(seller.fullName || 'SC')}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-base font-semibold text-[#F8FAFC]">
                    {seller.fullName}
                  </span>
                  {seller.isVerified && <BadgeCheck className="h-4 w-4 text-[#06B6D4]" />}
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  {seller.professionalTitle} · {seller.country}
                </p>
              </div>
            </Link>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className="flex items-center gap-1.5 rounded-xl border border-[#272A3A] bg-[#10121A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-[#8B5CF6]"
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                {isFav ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleContactSeller}
                className="flex items-center gap-1.5 rounded-xl border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-4 py-2 text-xs font-semibold text-[#06B6D4] transition hover:bg-[#06B6D4]/20"
              >
                <MessageSquare className="h-4 w-4" />
                Contact Seller
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">About This Service</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#A1A1AA]">
              {service.description}
            </p>

            <div className="mt-6 border-t border-[#272A3A] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Revision Policy
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">{service.revisionPolicy}</p>
            </div>

            {service.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {service.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#1B2030] px-3 py-1 text-xs text-[#A1A1AA]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
              Client Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-[#A1A1AA]">
                No buyer reviews yet for this service. Place an order and be the first to review!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border-t border-[#272A3A] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#F8FAFC]">
                        {rev.buyer?.fullName || 'Verified Buyer'}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#A1A1AA]">{rev.comment}</p>
                    <p className="mt-1 text-[11px] text-[#A1A1AA]/60">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Order Box */}
        <div className="lg:col-span-5">
          <div className="glass-elevated glow-border sticky top-24 rounded-3xl p-6">
            {/* Package Tabs */}
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#08090D] p-1.5">
              {['basic', 'standard', 'premium'].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedTier(tier)}
                  className={`rounded-lg py-2 text-xs font-semibold capitalize transition ${
                    selectedTier === tier
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white'
                      : 'text-[#A1A1AA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            {pkg && (
              <form onSubmit={handlePlaceOrder} className="mt-6 space-y-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-xl font-bold text-[#F8FAFC]">{pkg.name}</h3>
                  <span className="font-display text-2xl font-extrabold text-[#C4B5FD]">
                    {formatCurrency(pkg.price)}
                  </span>
                </div>

                <p className="text-sm text-[#A1A1AA]">{pkg.description}</p>

                <div className="flex items-center gap-5 text-xs font-medium text-[#F8FAFC]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#06B6D4]" />
                    {pkg.deliveryTime} Days Delivery
                  </span>
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="h-4 w-4 text-[#8B5CF6]" />
                    {pkg.revisions} Revisions
                  </span>
                </div>

                <ul className="space-y-2 border-t border-[#272A3A] pt-4 text-sm text-[#A1A1AA]">
                  {(pkg.features || []).map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                    Project Requirements (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Describe your goals, links, or deliverables..."
                    className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC] placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                    Payment Method
                  </label>
                  <select
                    value={paymentProvider}
                    onChange={(e) => setPaymentProvider(e.target.value)}
                    className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
                  >
                    <option value="manual">Manual / Escrow Agreement</option>
                    <option value="pakistan_local">Pakistan Local (JazzCash / EasyPaisa / Bank)</option>
                    <option value="stripe">Stripe (Requires Server Key)</option>
                    <option value="paypal">PayPal (Requires Server Key)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] py-3.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95 disabled:opacity-50"
                >
                  {placingOrder ? 'Placing Order...' : `Order ${pkg.name} (${formatCurrency(pkg.price)})`}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-[#A1A1AA]">
                  <ShieldCheck className="h-4 w-4 text-[#06B6D4]" />
                  <span>Protected by Skill Connect order milestones</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
