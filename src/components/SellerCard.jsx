import { Link } from 'react-router-dom';
import { Star, MapPin, BadgeCheck, Briefcase } from 'lucide-react';
import { formatCurrency, getInitials } from '../utils/formatters';

export default function SellerCard({ seller }) {
  return (
    <Link
      to={`/seller/${seller.username}`}
      className="group glass-card glow-border flex flex-col justify-between rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] font-display text-base font-bold text-white shadow-glow">
              {getInitials(seller.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#C4B5FD]">
                  {seller.fullName}
                </h3>
                {seller.isVerified && <BadgeCheck className="h-4 w-4 text-[#06B6D4]" />}
              </div>
              <p className="text-xs text-[#C4B5FD]">{seller.professionalTitle}</p>
            </div>
          </div>

          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              seller.availabilityStatus === 'Available'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-amber-500/15 text-amber-300'
            }`}
          >
            {seller.availabilityStatus}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">{seller.bio}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(seller.skills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-[#272A3A] bg-[#10121A] px-2 py-0.5 text-[11px] text-[#A1A1AA]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#272A3A] pt-3.5 text-xs text-[#A1A1AA]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-semibold text-amber-400">
            <Star className="h-3.5 w-3.5 fill-amber-400" />
            {Number(seller.rating || 5).toFixed(1)}
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-[#8B5CF6]" />
            {seller.completedProjects} jobs
          </span>
          <span className="hidden items-center gap-1 sm:flex">
            <MapPin className="h-3.5 w-3.5 text-[#06B6D4]" />
            {seller.country}
          </span>
        </div>
        <span className="font-display text-sm font-bold text-[#F8FAFC]">
          {formatCurrency(seller.hourlyRate)}/hr
        </span>
      </div>
    </Link>
  );
}
