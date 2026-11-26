import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, Star, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, STATUS_COLORS } from '../utils/formatters';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);

  const loadOrder = () => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  };

  useEffect(loadOrder, [id]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-12"><div className="h-64 animate-pulse rounded-3xl bg-[#151823]" /></div>;
  if (!order) return <div className="py-20 text-center text-[#A1A1AA]">Order not found</div>;

  const isBuyer = order.buyer?._id === user?._id;
  const isSeller = order.seller?._id === user?._id;

  const updateStatus = async (status, extra = {}) => {
    try {
      const { data } = await api.patch(`/orders/${order._id}/status`, { status, ...extra });
      toast.success(data.message);
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleCheckout = async () => {
    try {
      const { data } = await api.post('/payments/checkout', {
        orderId: order._id,
        provider: order.paymentProvider,
      });
      toast.success(data.message);
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        orderId: order._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Review submitted!');
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="glass-elevated glow-border rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-[#06B6D4]">{order.orderNumber}</span>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
              {order.service?.title}
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Package: <span className="capitalize text-[#C4B5FD]">{order.packageType}</span> ·
              Created {formatDate(order.createdAt)}
            </p>
          </div>
          <span className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
            {order.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 border-t border-[#272A3A] pt-6 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-xs text-[#A1A1AA]">Buyer</p>
            <p className="font-medium text-[#F8FAFC]">{order.buyer?.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-[#A1A1AA]">Seller</p>
            <p className="font-medium text-[#F8FAFC]">{order.seller?.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-[#A1A1AA]">Order Total</p>
            <p className="font-display text-lg font-bold text-[#C4B5FD]">
              {formatCurrency(order.price)}
            </p>
          </div>
        </div>

        {order.requirements && (
          <div className="mt-6 rounded-2xl border border-[#272A3A] bg-[#10121A] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Buyer Requirements
            </p>
            <p className="mt-1.5 text-sm text-[#F8FAFC]">{order.requirements}</p>
          </div>
        )}

        {order.deliveryMessage && (
          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Seller Delivery Note
            </p>
            <p className="mt-1.5 text-sm text-[#F8FAFC]">{order.deliveryMessage}</p>
          </div>
        )}

        {/* Payment Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#272A3A] bg-[#10121A] p-4">
          <div className="flex items-center gap-2.5 text-xs text-[#A1A1AA]">
            <CreditCard className="h-4 w-4 text-[#06B6D4]" />
            <span>
              Provider: <strong className="text-[#F8FAFC]">{order.paymentProvider}</strong> ·
              Payment Status: <strong className="text-[#C4B5FD]">{order.paymentStatus}</strong>
            </span>
          </div>
          {isBuyer && order.paymentStatus === 'pending' && order.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={handleCheckout}
              className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Payment Reference
            </button>
          )}
        </div>

        {/* Seller Actions */}
        {isSeller && !['Completed', 'Cancelled'].includes(order.status) && (
          <div className="mt-6 space-y-4 border-t border-[#272A3A] pt-6">
            <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">Seller Actions</h2>
            <div className="flex flex-wrap gap-3">
              {order.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateStatus('Accepted')}
                    className="rounded-xl bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Accept Order
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus('Cancelled')}
                    className="rounded-xl bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-300"
                  >
                    Decline
                  </button>
                </>
              )}
              {order.status === 'Accepted' && (
                <button
                  type="button"
                  onClick={() => updateStatus('In Progress')}
                  className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
                >
                  Start Work
                </button>
              )}
            </div>

            {['Accepted', 'In Progress', 'Revision Requested'].includes(order.status) && (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  placeholder="Enter delivery message or link to deliverables..."
                  value={deliveryMessage}
                  onChange={(e) => setDeliveryMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC]"
                />
                <button
                  type="button"
                  onClick={() => updateStatus('Delivered', { deliveryMessage })}
                  className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Deliver Completed Work
                </button>
              </div>
            )}
          </div>
        )}

        {/* Buyer Actions */}
        {isBuyer && order.status === 'Delivered' && (
          <div className="mt-6 space-y-4 border-t border-[#272A3A] pt-6">
            <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">Review Delivery</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => updateStatus('Completed')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve & Complete Order
              </button>
            </div>
            {order.revisionCount < order.maxRevisions && (
              <div className="space-y-2 pt-2">
                <input
                  type="text"
                  placeholder="Revision instructions..."
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC]"
                />
                <button
                  type="button"
                  onClick={() => updateStatus('Revision Requested', { revisionNote })}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300"
                >
                  Request Revision ({order.revisionCount}/{order.maxRevisions} used)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Form for Completed Orders */}
      {isBuyer && order.status === 'Completed' && !order.isReviewed && (
        <form onSubmit={submitReview} className="glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Leave a Review for {order.seller?.fullName}
          </h2>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setReviewForm({ ...reviewForm, rating: num })}
              >
                <Star
                  className={`h-6 w-6 ${
                    num <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-[#272A3A]'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            rows={3}
            placeholder="Share your experience working with this seller..."
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-3 text-sm text-[#F8FAFC]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Submit Review
          </button>
        </form>
      )}

      <Link to="/messages" className="inline-flex items-center gap-2 text-xs text-[#C4B5FD] hover:underline">
        <Clock className="h-3.5 w-3.5" /> Open Messages Workspace
      </Link>
    </div>
  );
}
