import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ServiceCard from '../components/ServiceCard';
import { useAuth } from '../context/AuthContext';

export default function ExploreServicesPage() {
  const { user, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxDelivery, setMaxDelivery] = useState('');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (category) params.set('category', category);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minRating) params.set('minRating', minRating);
        if (maxDelivery) params.set('maxDelivery', maxDelivery);
        params.set('sort', sort);
        params.set('page', page);
        params.set('limit', 12);

        const { data } = await api.get(`/services?${params.toString()}`);
        setServices(data.services || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch {
        toast.error('Failed to load services');
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [q, category, maxPrice, minRating, maxDelivery, sort, page]);

  const handleToggleFavorite = async (serviceId) => {
    if (!user) {
      toast.error('Please login to save favorites');
      return;
    }
    try {
      const { data } = await api.post(`/auth/favorites/${serviceId}`);
      toast.success(data.isFavorite ? 'Added to favorites' : 'Removed from favorites');
      refreshUser();
    } catch {
      toast.error('Could not update favorites');
    }
  };

  const applySearch = (e) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (category) next.set('category', category);
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Explore Services</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Discover {pagination.total} professional services across 30 global categories.
        </p>
      </div>

      {/* Filters Bar */}
      <form onSubmit={applySearch} className="glass-card mb-8 rounded-2xl p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A1A1AA]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search service, skill, or seller..."
              className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] py-2.5 pl-10 pr-4 text-sm text-[#F8FAFC] placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          >
            <option value="">Any Budget</option>
            <option value="50">Under $50</option>
            <option value="150">Under $150</option>
            <option value="300">Under $300</option>
            <option value="600">Under $600</option>
          </select>

          <select
            value={maxDelivery}
            onChange={(e) => {
              setMaxDelivery(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          >
            <option value="">Any Delivery</option>
            <option value="3">Up to 3 days</option>
            <option value="5">Up to 5 days</option>
            <option value="7">Up to 7 days</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#272A3A] pt-3 text-xs text-[#A1A1AA]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#8B5CF6]" />
            <span>Min Rating:</span>
            {['', '4.5', '4.8'].map((r) => (
              <button
                key={r || 'all'}
                type="button"
                onClick={() => {
                  setMinRating(r);
                  setPage(1);
                }}
                className={`rounded-lg px-2.5 py-1 transition ${
                  minRating === r
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-[#10121A] text-[#A1A1AA] hover:text-[#F8FAFC]'
                }`}
              >
                {r ? `${r}+ Stars` : 'All'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setQ('');
              setCategory('');
              setMaxPrice('');
              setMinRating('');
              setMaxDelivery('');
              setPage(1);
              setSearchParams({});
            }}
            className="text-[#C4B5FD] hover:underline"
          >
            Reset filters
          </button>
        </div>
      </form>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-[#151823]" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#F8FAFC]">No services matched</p>
          <p className="mt-1 text-sm text-[#A1A1AA]">Try broadening your search or clearing filters.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                isFavorite={user?.favorites?.includes(service._id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-[#272A3A] bg-[#151823] px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-sm text-[#A1A1AA]">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-[#272A3A] bg-[#151823] px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
