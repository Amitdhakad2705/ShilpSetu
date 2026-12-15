import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts (keep immediate for instant shell rendering)
import PublicLayout from '../layouts/PublicLayout';
import Home from '../pages/Home';

const ArtisanLayout = lazy(() => import('../layouts/ArtisanLayout'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout'));

// Public Pages (lazy loaded for fast initial paint)
const Explore = lazy(() => import('../pages/Explore'));
const ProductDetails = lazy(() => import('../pages/ProductDetails'));
const Artisans = lazy(() => import('../pages/Artisans'));
const ArtisanProfile = lazy(() => import('../pages/ArtisanProfile'));
const Wishlist = lazy(() => import('../pages/Wishlist'));
const CustomOrder = lazy(() => import('../pages/CustomOrder'));
const About = lazy(() => import('../pages/About'));
const Contact = lazy(() => import('../pages/Contact'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Profile = lazy(() => import('../pages/Profile'));
const NotFound = lazy(() => import('../pages/NotFound'));

// Customer Pages
const CustomerDashboard = lazy(() => import('../pages/customer/CustomerDashboard'));
const MyEnquiries = lazy(() => import('../pages/customer/MyEnquiries'));

// Artisan Pages
const ArtisanDashboard = lazy(() => import('../pages/artisan/ArtisanDashboard'));
const MyProducts = lazy(() => import('../pages/artisan/MyProducts'));
const AddProduct = lazy(() => import('../pages/artisan/AddProduct'));
const EditProduct = lazy(() => import('../pages/artisan/EditProduct'));
const ManageEnquiries = lazy(() => import('../pages/artisan/ManageEnquiries'));

// Admin Pages
const AdminLogin = lazy(() => import('../pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const ProductModeration = lazy(() => import('../pages/admin/ProductModeration'));
const ArtisanVerification = lazy(() => import('../pages/admin/ArtisanVerification'));
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers'));
const AllEnquiries = lazy(() => import('../pages/admin/AllEnquiries'));
const ManageCategories = lazy(() => import('../pages/admin/ManageCategories'));
const SupportMessages = lazy(() => import('../pages/admin/SupportMessages'));

const RouteLoader = () => (
  <div style={{ textAlign: 'center', padding: '100px 0' }}>
    <div className="spinner" style={{ margin: '0 auto 12px' }} />
    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>Loading ShilpSetu...</p>
  </div>
);

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div className="spinner" style={{ margin: '0 auto 12px' }} />
        <p>Verifying credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="container" style={{ padding: '80px 16px', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '32px', background: 'var(--color-bg-card)' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)', marginBottom: '12px', fontSize: '1.8rem' }}>
            {allowedRoles.includes('admin') && !allowedRoles.includes('artisan') ? 'Administrator Access Required' : 'Artisan Workshop Access Required'}
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px', lineHeight: 1.6, fontSize: '0.9rem' }}>
            Aapka account currently <strong>{user?.role}</strong> role ke sath logged in hai. Is portal ko access karne ke liye <strong>{allowedRoles[0]}</strong> account se login karein (Login page par one-click Demo button available hai).
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary btn-sm">
              Switch Account (Login)
            </Link>
            <Link to="/" className="btn btn-secondary btn-sm">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
      {/* 1. Public & Customer Routes wrapped in PublicLayout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/artisans" element={<Artisans />} />
        <Route path="/artisans/:id" element={<ArtisanProfile />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/custom-order" element={<CustomOrder />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer Protected Pages */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['customer', 'artisan', 'admin']}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/enquiries"
          element={
            <ProtectedRoute allowedRoles={['customer', 'artisan', 'admin']}>
              <MyEnquiries />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['customer', 'artisan', 'admin']}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* 2. Artisan Dashboard Portal */}
      <Route
        path="/artisan"
        element={
          <ProtectedRoute allowedRoles={['artisan', 'admin']}>
            <ArtisanLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/artisan/dashboard" replace />} />
        <Route path="dashboard" element={<ArtisanDashboard />} />
        <Route path="products" element={<MyProducts />} />
        <Route path="add-product" element={<AddProduct />} />
        <Route path="edit-product/:id" element={<EditProduct />} />
        <Route path="enquiries" element={<ManageEnquiries />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* 3. Dedicated Private Admin Login (Standalone) */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* 4. Admin Governance Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="moderation" element={<ProductModeration />} />
        <Route path="verification" element={<ArtisanVerification />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="enquiries" element={<AllEnquiries />} />
        <Route path="categories" element={<ManageCategories />} />
        <Route path="messages" element={<SupportMessages />} />
      </Route>
    </Routes>
    </Suspense>
  );
};

export default AppRoutes;
