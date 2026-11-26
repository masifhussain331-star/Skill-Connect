import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Globe,
  Star,
  CheckCircle2,
  ChevronDown,
  Users,
  Layers,
  Award,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Hero3DScene from '../components/Hero3DScene';
import ServiceCard from '../components/ServiceCard';
import SellerCard from '../components/SellerCard';
import { FAQS, TESTIMONIALS } from '../data/marketplaceData';
import { formatCurrency } from '../utils/formatters';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredSellers, setFeaturedSellers] = useState([]);
  const [popularServices, setPopularServices] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, sellerRes, serviceRes] = await Promise.all([
          api.get('/services/categories'),
          api.get('/sellers?limit=4&sort=rating'),
          api.get('/services?limit=6&sort=popular'),
        ]);
        setCategories(catRes.data.categories || []);
        setFeaturedSellers(sellerRes.data.sellers || []);
        setPopularServices(serviceRes.data.services || []);
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const { data } = await api.get(
          `/services/suggestions?q=${encodeURIComponent(searchQuery.trim())}`
        );
        setSuggestions(data.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success('Subscribed to Skill Connect updates!');
    setNewsletterEmail('');
  };

  return (
    <div className="relative overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[86vh] border-b border-[#272A3A] bg-[#08090D] py-20 lg:py-28">
        <div className="perspective-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#8B5CF6]/20 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#06B6D4]/15 blur-[140px]" />
        <Hero3DScene />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#151823]/90 px-4 py-1.5 text-xs font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
              <span>Global Freelance Marketplace — Connect Skills. Create Opportunities.</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-[64px]">
              Discover Talent.
              <br />
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#C4B5FD] to-[#06B6D4] bg-clip-text text-transparent">
                Unlock Possibilities.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Connect with skilled professionals worldwide and turn your ideas into extraordinary
              results.
            </p>

            {/* Interactive Search Bar */}
            <div className="relative mt-8 max-w-2xl">
              <form
                onSubmit={handleSearch}
                className="glass-elevated flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3 px-3">
                  <Search className="h-5 w-5 shrink-0 text-[#8B5CF6]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by skill, service, or seller name..."
                    className="w-full bg-transparent py-2.5 text-sm text-[#F8FAFC] placeholder-[#A1A1AA] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
                >
                  Search Talent
                </button>
              </form>

              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-[#272A3A] bg-[#151823] p-2 shadow-luxury">
                  {suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        navigate(
                          item.type === 'seller'
                            ? `/seller/${item.username}`
                            : `/services/${item.id}`
                        )
                      }
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-[#1B2030]"
                    >
                      <span className="truncate font-medium text-[#F8FAFC]">{item.label}</span>
                      <span className="ml-2 shrink-0 text-xs text-[#C4B5FD]">{item.sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Hero CTA Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:bg-[#7C3AED]"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register?role=seller"
                className="inline-flex items-center gap-2 rounded-xl border border-[#272A3A] bg-[#151823] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#06B6D4]/60 hover:bg-[#1B2030]"
              >
                Become a Seller
              </Link>
            </div>
          </motion.div>

          {/* Floating 3D Service Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="hidden lg:col-span-5 lg:grid lg:gap-4"
          >
            {(popularServices.length > 0
              ? popularServices.slice(0, 3)
              : [
                  {
                    _id: 'preview-1',
                    title: 'Full-Stack React & Node.js SaaS Architecture',
                    category: 'Web Development',
                    startingPrice: 180,
                    rating: 4.95,
                  },
                  {
                    _id: 'preview-2',
                    title: 'Luxury Dark UI/UX Design System in Figma',
                    category: 'UI/UX Design',
                    startingPrice: 140,
                    rating: 4.92,
                  },
                  {
                    _id: 'preview-3',
                    title: 'Custom AI Agents & RAG Automation Pipelines',
                    category: 'AI and Machine Learning',
                    startingPrice: 240,
                    rating: 4.98,
                  },
                ]
            ).map((card, i) => (
              <div
                key={card._id}
                style={{ transform: `translateX(${i === 1 ? '-18px' : '0px'})` }}
                className="glass-elevated glow-border rounded-2xl p-4 shadow-luxury transition duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#8B5CF6]/15 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
                    {card.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {Number(card.rating || 4.9).toFixed(1)}
                  </span>
                </div>
                <p className="mt-2.5 line-clamp-1 font-display text-base font-semibold text-[#F8FAFC]">
                  {card.title}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#A1A1AA]">
                  <span>Verified Global Talent</span>
                  <span className="font-display text-sm font-bold text-[#06B6D4]">
                    From {formatCurrency(card.startingPrice)}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 2. STATISTICS SECTION */}
      <section className="border-b border-[#272A3A] bg-[#10121A] py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { icon: Users, label: 'Initial Seller Profiles', value: '100+' },
            { icon: Layers, label: 'Skill Categories', value: '30+' },
            { icon: Globe, label: 'Global Reach', value: 'Worldwide' },
            { icon: Award, label: 'Package Tiers', value: '3 Tiers' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card flex items-center gap-4 rounded-2xl p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#C4B5FD]">
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#F8FAFC]">{stat.value}</p>
                <p className="text-xs text-[#A1A1AA]">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BROWSE CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#06B6D4]">
              30 Specialized Disciplines
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
              Browse Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:underline"
          >
            View all 30 categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.slug}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="glass-card glow-border group rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#C4B5FD]">
                  {cat.name}
                </span>
                <span className="rounded-lg bg-[#1B2030] px-2.5 py-1 text-xs font-medium text-[#06B6D4]">
                  {cat.serviceCount}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-[#A1A1AA]">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED SELLERS */}
      <section className="border-y border-[#272A3A] bg-[#10121A] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
                Top Rated Professionals
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
                Featured Sellers
              </h2>
            </div>
            <Link
              to="/talent"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:underline"
            >
              Explore 100+ sellers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-[#151823]" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredSellers.map((seller) => (
                <SellerCard key={seller._id} seller={seller} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. POPULAR SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#06B6D4]">
              Ready-to-Order Packages
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
              Popular Services
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:underline"
          >
            Browse all services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularServices.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      </section>

      {/* 6. HOW IT WORKS & WHY CHOOSE US */}
      <section className="border-y border-[#272A3A] bg-[#10121A] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
              Seamless Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
              How Skill Connect Works
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Discover & Compare',
                desc: 'Search across 30 categories and compare Basic, Standard, and Premium packages from verified global talent.',
              },
              {
                step: '02',
                title: 'Collaborate in Real Time',
                desc: 'Use Socket.IO messaging, file sharing, and WebRTC voice/video calls to align on every detail.',
              },
              {
                step: '03',
                title: 'Approve & Deliver',
                desc: 'Track order milestones from Pending to Completed, request revisions if needed, and leave verified reviews.',
              },
            ].map((item) => (
              <div key={item.step} className="glass-card rounded-2xl p-6">
                <span className="font-display text-3xl font-extrabold text-[#8B5CF6]/50">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#F8FAFC]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Enterprise-Grade Security',
                desc: 'JWT authentication, role-based access control, hashed passwords, and protected order workflows.',
              },
              {
                icon: Zap,
                title: 'Fast Global Hiring',
                desc: 'Filter by price, delivery speed, country, and rating to find the right expert in seconds.',
              },
              {
                icon: CheckCircle2,
                title: 'Built for Growth',
                desc: 'Dedicated Buyer, Seller, and Admin dashboards with real-time earnings and analytics.',
              },
            ].map((feat) => (
              <div key={feat.title} className="flex gap-4 rounded-2xl border border-[#272A3A] bg-[#151823] p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#06B6D4]/15 text-[#06B6D4]">
                  <feat.icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold text-[#F8FAFC]">
                    {feat.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BECOME A SELLER CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="glass-elevated glow-border relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#06B6D4]">
                Monetize Your Expertise
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
                Ready to showcase your skills to the world?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                Create your seller profile, publish 3-tier service packages, manage client orders,
                and grow your global freelance business on Skill Connect.
              </p>
            </div>
            <Link
              to="/register?role=seller"
              className="shrink-0 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-7 py-4 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              Start Selling Today
            </Link>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="border-y border-[#272A3A] bg-[#10121A] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-bold text-[#F8FAFC]">
            Trusted by Global Teams & Talent
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card rounded-2xl p-6">
                <div className="mb-3 flex gap-1 text-amber-400">
                  {[...Array(t.rating)].map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#F8FAFC]">"{t.quote}"</p>
                <div className="mt-5 border-t border-[#272A3A] pt-3">
                  <p className="font-display text-sm font-semibold text-[#C4B5FD]">{t.name}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    {t.role} · {t.country}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FAQ & NEWSLETTER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold text-[#F8FAFC]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
              {FAQS.map((faq, idx) => (
                <div key={faq.q} className="glass-card rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left font-display text-sm font-semibold text-[#F8FAFC]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#8B5CF6] transition ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="border-t border-[#272A3A] px-5 py-4 text-sm text-[#A1A1AA]">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-elevated glow-border rounded-3xl p-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#06B6D4]">
                Stay Updated
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">
                Skill Connect Newsletter
              </h3>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Receive curated top talent spotlights, marketplace updates, and remote work insights.
              </p>
              <form onSubmit={handleNewsletter} className="mt-6 space-y-3">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
