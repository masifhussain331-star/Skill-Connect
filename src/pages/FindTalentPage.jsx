import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import SellerCard from '../components/SellerCard';

export default function FindTalentPage() {
  const [sellers, setSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchSellers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (category) params.set('category', category);
        if (experienceLevel) params.set('experienceLevel', experienceLevel);
        params.set('sort', sort);
        params.set('page', page);
        params.set('limit', 12);

        const { data } = await api.get(`/sellers?${params.toString()}`);
        setSellers(data.sellers || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch {
        toast.error('Failed to load talent directory');
      } finally {
        setLoading(false);
      }
    };
    fetchSellers();
  }, [q, category, experienceLevel, sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Find Global Talent</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Browse {pagination.total} skilled professionals worldwide (including 100 seeded sample profiles).
        </p>
      </div>

      <div className="glass-card mb-8 grid gap-3 rounded-2xl p-4 md:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A1A1AA]" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Name, skill, or country..."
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
          <option value="">All Skill Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={experienceLevel}
          onChange={(e) => {
            setExperienceLevel(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
        >
          <option value="">All Experience Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Expert">Expert</option>
          <option value="Top Rated">Top Rated</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#272A3A] bg-[#08090D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
        >
          <option value="rating">Top Rated</option>
          <option value="projects">Most Completed Jobs</option>
          <option value="rate_asc">Hourly Rate: Low to High</option>
          <option value="rate_desc">Hourly Rate: High to Low</option>
        </select>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-[#151823]" />
          ))}
        </div>
      ) : sellers.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#F8FAFC]">No sellers found</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sellers.map((seller) => (
              <SellerCard key={seller._id} seller={seller} />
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
