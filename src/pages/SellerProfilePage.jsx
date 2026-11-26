import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, MapPin, BadgeCheck, Languages, Briefcase, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ServiceCard from '../components/ServiceCard';
import { formatCurrency, getInitials } from '../utils/formatters';

export default function SellerProfilePage() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [seller, setSeller] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/sellers/${identifier}`)
      .then((res) => {
        setSeller(res.data.seller);
        setServices(res.data.services || []);
      })
      .catch(() => toast.error('Seller profile not found'))
      .finally(() => setLoading(false));
  }, [identifier]);

  const handleContact = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/messages/conversations', {
        recipientId: seller.user._id || seller.user,
      });
      navigate(`/messages?c=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not open chat');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-3xl bg-[#151823]" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Seller not found</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Card */}
      <div className="glass-elevated glow-border rounded-3xl p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] font-display text-2xl font-extrabold text-white shadow-glow">
              {getInitials(seller.fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  {seller.fullName}
                </h1>
                {seller.isVerified && <BadgeCheck className="h-5 w-5 text-[#06B6D4]" />}
                <span className="rounded-full bg-[#8B5CF6]/15 px-3 py-0.5 text-xs font-medium text-[#C4B5FD]">
                  {seller.sellerId}
                </span>
                {seller.isSampleData && (
                  <span className="rounded-full border border-[#272A3A] bg-[#10121A] px-2.5 py-0.5 text-[11px] text-[#A1A1AA]">
                    Sample Marketplace Profile
                  </span>
                )}
              </div>
              <p className="mt-1 text-base font-medium text-[#C4B5FD]">{seller.professionalTitle}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#A1A1AA]">
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <Star className="h-4 w-4 fill-amber-400" />
                  {Number(seller.rating).toFixed(1)} ({seller.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-[#06B6D4]" />
                  {seller.country}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-[#8B5CF6]" />
                  {seller.completedProjects} Completed Projects
                </span>
                <span className="flex items-center gap-1">
                  <Languages className="h-4 w-4 text-[#C4B5FD]" />
                  {(seller.languages || []).join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="text-left md:text-right">
              <p className="text-xs text-[#A1A1AA]">Hourly Rate</p>
              <p className="font-display text-2xl font-bold text-[#F8FAFC]">
                {formatCurrency(seller.hourlyRate)}/hr
              </p>
            </div>
            <button
              type="button"
              onClick={handleContact}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              <MessageSquare className="h-4 w-4" />
              Message {seller.fullName.split(' ')[0]}
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-[#272A3A] pt-6">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#C4B5FD]">
            About
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{seller.bio}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(seller.skills || []).map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-[#272A3A] bg-[#10121A] px-3 py-1 text-xs font-medium text-[#F8FAFC]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Portfolio */}
      {seller.portfolioItems?.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-2xl font-bold text-[#F8FAFC]">Portfolio</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {seller.portfolioItems.map((item, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-5">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#A1A1AA]">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Services */}
      <section className="mt-12">
        <h2 className="mb-5 font-display text-2xl font-bold text-[#F8FAFC]">
          Services by {seller.fullName}
        </h2>
        {services.length === 0 ? (
          <p className="text-sm text-[#A1A1AA]">No active services listed yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard key={s._id} service={{ ...s, sellerProfile: seller }} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
