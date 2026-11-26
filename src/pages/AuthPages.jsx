import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      toast.success('Welcome back to Skill Connect!');
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/buyer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-elevated glow-border w-full rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Sign In</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">Connect Skills. Create Opportunities.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />

          <div className="text-right">
            <Link to="/forgot-password" className="text-xs text-[#C4B5FD] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] py-3 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#A1A1AA]">
          New to Skill Connect?{' '}
          <Link to="/register" className="font-semibold text-[#C4B5FD] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'buyer';

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: 'Pakistan',
    role: ['buyer', 'seller', 'both'].includes(defaultRole) ? defaultRole : 'buyer',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setLoading(true);
    try {
      const data = await register(form);
      toast.success('Account created successfully!');
      if (data.user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/buyer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg items-center px-4 py-12">
      <div className="glass-elevated glow-border w-full rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Create Account</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Join Skill Connect as a Buyer, Seller, or Both.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
            <input
              required
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="password"
              placeholder="Password (min 6 chars)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
            <input
              required
              type="password"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Country"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="buyer">Register as Buyer</option>
              <option value="seller">Register as Seller</option>
              <option value="both">Buyer & Seller</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] py-3 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#A1A1AA]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#C4B5FD] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.resetToken) setResetToken(data.resetToken);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="glass-elevated w-full rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Forgot Password</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Enter your account email to generate a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#8B5CF6] py-3 text-sm font-semibold text-white"
          >
            {loading ? 'Sending...' : 'Request Reset'}
          </button>
        </form>

        {resetToken && (
          <div className="mt-4 rounded-xl border border-[#06B6D4]/40 bg-[#06B6D4]/10 p-3 text-xs text-[#F8FAFC]">
            <p className="font-semibold">Development Reset Link:</p>
            <Link to={`/reset-password/${resetToken}`} className="text-[#06B6D4] underline break-all">
              Click here to reset password
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, form);
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="glass-elevated w-full rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Reset Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="password"
            placeholder="New Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC]"
          />
          <input
            required
            type="password"
            placeholder="Confirm New Password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-3 text-sm text-[#F8FAFC]"
          />
          <button type="submit" className="w-full rounded-xl bg-[#8B5CF6] py-3 text-sm font-semibold text-white">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('Verifying your email...');

  useEffect(() => {
    api
      .get(`/auth/verify-email/${token}`)
      .then((res) => setStatus(res.data.message))
      .catch((err) => setStatus(err.response?.data?.message || 'Verification failed'));
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <div className="glass-card rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Email Verification</h1>
        <p className="mt-3 text-sm text-[#C4B5FD]">{status}</p>
        <Link to="/login" className="mt-6 inline-block rounded-xl bg-[#8B5CF6] px-6 py-2.5 text-sm font-semibold text-white">
          Go to Login
        </Link>
      </div>
    </div>
  );
}
