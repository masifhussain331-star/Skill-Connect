import { Link } from 'react-router-dom';
import { MapPin, Sparkles, Globe, Target, ArrowRight } from 'lucide-react';
import { OWNER_PROFILE } from '../data/marketplaceData';

export default function AboutOwnerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-elevated glow-border rounded-3xl p-8 sm:p-12">
        <div className="flex flex-col items-start gap-8 md:flex-row md:items-center">
          {/* MAH Initials Avatar */}
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] font-display text-3xl font-extrabold tracking-wider text-white shadow-glow">
            {OWNER_PROFILE.avatarInitials}
          </div>

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-3.5 py-1 text-xs font-semibold text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
              <span>{OWNER_PROFILE.position}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              {OWNER_PROFILE.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#A1A1AA]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#06B6D4]" />
                {OWNER_PROFILE.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[#8B5CF6]" />
                Audience: Worldwide
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#C4B5FD]">
              "{OWNER_PROFILE.tagline}"
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">About the Founder</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{OWNER_PROFILE.bio}</p>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#06B6D4]" />
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Platform Vision</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{OWNER_PROFILE.vision}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 border-t border-[#272A3A] pt-8">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white shadow-glow"
          >
            Explore Skill Connect <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="rounded-xl border border-[#272A3A] bg-[#10121A] px-6 py-3 text-sm font-semibold text-[#F8FAFC] hover:border-[#8B5CF6]"
          >
            Contact Platform Support
          </Link>
        </div>
      </div>
    </div>
  );
}
