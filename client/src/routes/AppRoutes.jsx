import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import ArtisanLayout from '../layouts/ArtisanLayout';
import AdminLayout from '../layouts/AdminLayout';

// Public Pages
import Home from '../pages/Home';
import Explore from '../pages/Explore';
import ProductDetails from '../pages/ProductDetails';
import Artisans from '../pages/Artisans';
import ArtisanProfile from '../pages/ArtisanProfile';
import Wishlist from '../pages/Wishlist';
import CustomOrder from '../pages/CustomOrder';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';

// Customer Pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import MyEnquiries from '../pages/customer/MyEnquiries';

// Artisan Pages
import ArtisanDashboard from '../pages/artisan/ArtisanDashboard';
import MyProducts from '../pages/artisan/MyProducts';
import AddProduct from '../pages/artisan/AddProduct';
import EditProduct from '../pages/artisan/EditProduct';
import ManageEnquiries from '../pages/artisan/ManageEnquiries';

// Admin Pages
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ProductModeration from '../pages/admin/ProductModeration';
import ArtisanVerification from '../pages/admin/ArtisanVerification';
import ManageUsers from '../pages/admin/ManageUsers';
import AllEnquiries from '../pages/admin/AllEnquiries';
import ManageCategories from '../pages/admin/ManageCategories';
import SupportMessages from '../pages/admin/SupportMessages';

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
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '32px', background: '#FFFFFF' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)', marginBottom: '12px', fontSize: '1.8rem' }}>
            {allowedRoles.includes('admin') && !allowedRoles.includes('artisan') ? 'Administrator Access Required' : 'Artisan Workshop Access Required'}
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px', lineHeight: 1.6, fontSize: '0.9rem' }}>
            Aapka account currently <strong>{user?.role}</strong> role ke sath logged in hai. Is portal ko access karne ke liye <strong>{allowedRoles[0]}</strong> account se login karein (Login page par one-click Demo button available hai).
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <a href="/login" className="btn btn-primary btn-sm">
              Switch Account (Login)
            </a>
            <a href="/" className="btn btn-secondary btn-sm">
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

const AppRoutes = () => {
  return (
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
  );
};

export default AppRoutes;
