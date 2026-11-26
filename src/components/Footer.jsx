import { Link } from 'react-router-dom';
import { Sparkles, Globe, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#272A3A] bg-[#08090D] text-[#A1A1AA]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4]">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-[#F8FAFC]">
                Skill <span className="text-[#C4B5FD]">Connect</span>
              </span>
            </Link>
            <p className="text-sm font-medium text-[#C4B5FD]">
              Connect Skills. Create Opportunities.
            </p>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              A global freelance marketplace empowering skilled professionals and ambitious buyers worldwide.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <Globe className="h-4 w-4 text-[#06B6D4]" />
              <span>Worldwide Marketplace</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/explore" className="transition hover:text-[#F8FAFC]">Explore Services</Link></li>
              <li><Link to="/talent" className="transition hover:text-[#F8FAFC]">Find Talent</Link></li>
              <li><Link to="/categories" className="transition hover:text-[#F8FAFC]">All Categories</Link></li>
              <li><Link to="/register?role=seller" className="transition hover:text-[#F8FAFC]">Become a Seller</Link></li>
              <li><Link to="/faq" className="transition hover:text-[#F8FAFC]">FAQ</Link></li>
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Top Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/explore?category=Web%20Development" className="transition hover:text-[#F8FAFC]">Web Development</Link></li>
              <li><Link to="/explore?category=UI%2FUX%20Design" className="transition hover:text-[#F8FAFC]">UI/UX Design</Link></li>
              <li><Link to="/explore?category=AI%20and%20Machine%20Learning" className="transition hover:text-[#F8FAFC]">AI & Machine Learning</Link></li>
              <li><Link to="/explore?category=Digital%20Marketing" className="transition hover:text-[#F8FAFC]">Digital Marketing</Link></li>
              <li><Link to="/explore?category=Cloud%20and%20DevOps" className="transition hover:text-[#F8FAFC]">Cloud & DevOps</Link></li>
            </ul>
          </div>

          {/* Company & Owner */}
          <div>
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Company & Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="transition hover:text-[#C4B5FD]">About Owner (M Asif Hussain)</Link></li>
              <li><Link to="/contact" className="transition hover:text-[#F8FAFC]">Contact Us</Link></li>
              <li><Link to="/privacy" className="transition hover:text-[#F8FAFC]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition hover:text-[#F8FAFC]">Terms & Conditions</Link></li>
            </ul>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#272A3A] bg-[#10121A] px-3 py-2 text-xs">
              <Mail className="h-4 w-4 text-[#8B5CF6]" />
              <span>Support via Contact Page</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#272A3A] pt-8 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} Skill Connect. Founded & Developed by{' '}
            <Link to="/about" className="font-semibold text-[#C4B5FD] hover:underline">
              M Asif Hussain
            </Link>{' '}
            (Pakistan).
          </p>
          <p className="text-[#A1A1AA]">Connect Skills. Create Opportunities.</p>
        </div>
      </div>
    </footer>
  );
}
