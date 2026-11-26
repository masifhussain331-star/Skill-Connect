import { useState } from 'react';
import toast from 'react-hot-toast';
import { FAQS } from '../data/marketplaceData';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you! Your message has been received by Skill Connect support.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-elevated rounded-3xl p-8">
        <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Contact Skill Connect</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Have a question about hiring talent, selling services, or platform partnerships? Send us a message.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Your Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
            <input
              required
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
          <input
            required
            type="text"
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />
          <textarea
            required
            rows={5}
            placeholder="How can we help?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] p-4 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white shadow-glow"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="glass-card rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#C4B5FD]">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-8 space-y-4 text-sm leading-relaxed text-[#A1A1AA]">
        <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Privacy Policy</h1>
        <p>
          Skill Connect respects your privacy. We collect only the information required to operate
          your buyer, seller, or administrator account, process orders, and enable real-time
          communication.
        </p>
        <p>
          Passwords are cryptographically hashed using bcrypt and never stored in plain text. Payment
          card numbers are never stored on Skill Connect servers.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-8 space-y-4 text-sm leading-relaxed text-[#A1A1AA]">
        <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">Terms & Conditions</h1>
        <p>
          By using Skill Connect ("Connect Skills. Create Opportunities."), buyers and sellers agree
          to conduct all marketplace collaborations professionally and adhere to agreed package
          deliverables and revision terms.
        </p>
        <p>
          Initial sample marketplace profiles marked as sample data are provided for marketplace
          demonstration. Platform administrators reserve the right to moderate reported content.
        </p>
      </div>
    </div>
  );
}
