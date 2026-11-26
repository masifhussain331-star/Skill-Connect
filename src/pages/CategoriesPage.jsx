import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/services/categories')
      .then((res) => setCategories(res.data.categories || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#06B6D4]">
          Marketplace Directory
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
          All 30 Skill Categories
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Select a category to explore specialized services and verified talent.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-[#151823]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="glass-card glow-border group flex flex-col justify-between rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC] group-hover:text-[#C4B5FD]">
                    {cat.name}
                  </h2>
                  <span className="rounded-full bg-[#8B5CF6]/15 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
                    {cat.serviceCount} services
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                  {cat.description}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-[#06B6D4]">
                <span>Explore {cat.name}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
