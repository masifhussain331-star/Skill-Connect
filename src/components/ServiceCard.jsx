import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, Clock, BadgeCheck } from 'lucide-react';
import { formatCurrency, getInitials } from '../utils/formatters';

export default function ServiceCard({ service, isFavorite = false, onToggleFavorite }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const seller = service.sellerProfile || {};

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    setTilt({ x, y });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{
        transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
      }}
      className="group glass-card glow-border relative flex flex-col justify-between rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
    >
      <div>
        {/* Category + Favorite */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
            {service.category}
          </span>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(service._id)}
              aria-label="Toggle favorite"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#272A3A] bg-[#10121A] text-[#A1A1AA] transition hover:border-[#8B5CF6]/50 hover:text-rose-400"
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}
        </div>

        {/* Title */}
        <Link to={`/services/${service._id}`} className="block">
          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-[#F8FAFC] transition group-hover:text-[#C4B5FD]">
            {service.title}
          </h3>
        </Link>

        {/* Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(service.tags || []).slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[#1B2030] px-2 py-0.5 text-[11px] text-[#A1A1AA]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-[#272A3A] pt-4">
        {/* Seller info */}
        <Link
          to={`/seller/${seller.username || ''}`}
          className="mb-3 flex items-center gap-2.5 text-sm"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6]/80 to-[#06B6D4]/80 text-xs font-bold text-white">
            {getInitials(seller.fullName || 'SC')}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="truncate font-medium text-[#F8FAFC]">{seller.fullName || 'Seller'}</span>
              {seller.isVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#06B6D4]" />}
            </div>
            <p className="truncate text-xs text-[#A1A1AA]">{seller.country || 'Global'}</p>
          </div>
        </Link>

        {/* Rating + Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-[#A1A1AA]">
            <span className="flex items-center gap-1 font-semibold text-amber-400">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {Number(service.rating || 5).toFixed(1)}
              <span className="font-normal text-[#A1A1AA]">({service.reviewCount || 0})</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#06B6D4]" />
              {service.deliveryTime}d
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">From </span>
            <span className="font-display text-base font-bold text-[#F8FAFC]">
              {formatCurrency(service.startingPrice)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
