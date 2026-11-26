import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Star,
  Settings,
  Briefcase,
  DollarSign,
  Users,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ExploreServicesPage from './pages/ExploreServicesPage';
import FindTalentPage from './pages/FindTalentPage';
import CategoriesPage from './pages/CategoriesPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';
import SellerProfilePage from './pages/SellerProfilePage';
import AboutOwnerPage from './pages/AboutOwnerPage';
import { ContactPage, FaqPage, PrivacyPage, TermsPage } from './pages/StaticPages';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './pages/AuthPages';
import {
  BuyerOverview,
  BuyerOrdersPage,
  BuyerFavoritesPage,
  BuyerReviewsPage,
  BuyerSettingsPage,
} from './pages/BuyerDashboard';
import {
  SellerOverview,
  SellerServicesPage,
  ServiceFormPage,
  SellerOrdersPage,
  SellerEarningsPage,
  SellerPortfolioPage,
  SellerSettingsPage,
} from './pages/SellerDashboard';
import {
  AdminOverview,
  AdminUsersPage,
  AdminSellersPage,
  AdminServicesPage,
  AdminCategoriesPage,
  AdminReviewsPage,
  AdminOrdersPage,
  AdminSettingsPage,
} from './pages/AdminDashboard';
import OrderDetailsPage from './pages/OrderDetailsPage';
import MessagesPage from './pages/MessagesPage';

const BUYER_LINKS = [
  { to: '/buyer/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/buyer/orders', label: 'My Orders', icon: ShoppingBag },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/buyer/favorites', label: 'Favorites', icon: Heart },
  { to: '/buyer/reviews', label: 'Reviews', icon: Star },
  { to: '/buyer/settings', label: 'Settings', icon: Settings },
];

const SELLER_LINKS = [
  { to: '/seller/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seller/services', label: 'My Services', icon: Briefcase },
  { to: '/seller/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/seller/earnings', label: 'Earnings', icon: DollarSign },
  { to: '/seller/portfolio', label: 'Portfolio', icon: Star },
  { to: '/seller/settings', label: 'Seller Settings', icon: Settings },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: ShieldCheck, end: true },
  { to: '/admin/users', label: 'Manage Users', icon: Users },
  { to: '/admin/sellers', label: 'Manage Sellers', icon: Briefcase },
  { to: '/admin/services', label: 'Manage Services', icon: ShoppingBag },
  { to: '/admin/orders', label: 'Manage Orders', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Manage Categories', icon: LayoutDashboard },
  { to: '/admin/reviews', label: 'Manage Reviews', icon: Star },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
];

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#151823',
                color: '#F8FAFC',
                border: '1px solid #272A3A',
              },
            }}
          />
          <Routes>
            {/* Public & Main Layout Routes */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExploreServicesPage />} />
              <Route path="/talent" element={<FindTalentPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/services/:id" element={<ServiceDetailsPage />} />
              <Route path="/seller/:identifier" element={<SellerProfilePage />} />
              <Route path="/about" element={<AboutOwnerPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Auth */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

              {/* Shared Authenticated Pages */}
              <Route
                path="/orders/:id"
                element={
                  <ProtectedRoute>
                    <OrderDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <ProtectedRoute>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Buyer Dashboard */}
            <Route
              path="/buyer"
              element={
                <ProtectedRoute roles={['buyer', 'both', 'admin']}>
                  <DashboardLayout title="Buyer Workspace" links={BUYER_LINKS} />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<BuyerOverview />} />
              <Route path="orders" element={<BuyerOrdersPage />} />
              <Route path="favorites" element={<BuyerFavoritesPage />} />
              <Route path="reviews" element={<BuyerReviewsPage />} />
              <Route path="settings" element={<BuyerSettingsPage />} />
            </Route>

            {/* Seller Dashboard */}
            <Route
              path="/seller"
              element={
                <ProtectedRoute roles={['seller', 'both', 'admin']}>
                  <DashboardLayout title="Seller Studio" links={SELLER_LINKS} />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<SellerOverview />} />
              <Route path="services" element={<SellerServicesPage />} />
              <Route path="services/new" element={<ServiceFormPage />} />
              <Route path="services/edit/:id" element={<ServiceFormPage />} />
              <Route path="orders" element={<SellerOrdersPage />} />
              <Route path="earnings" element={<SellerEarningsPage />} />
              <Route path="portfolio" element={<SellerPortfolioPage />} />
              <Route path="settings" element={<SellerSettingsPage />} />
            </Route>

            {/* Admin Console */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <DashboardLayout title="Admin Console" links={ADMIN_LINKS} />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverview />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="sellers" element={<AdminSellersPage />} />
              <Route path="services" element={<AdminServicesPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
