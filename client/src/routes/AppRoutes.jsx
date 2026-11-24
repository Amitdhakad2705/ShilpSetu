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
import ArtisanProfile from '../pages/ArtisanProfile';
import Wishlist from '../pages/Wishlist';
import CustomOrder from '../pages/CustomOrder';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Login from '../pages/Login';
import Register from '../pages/Register';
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
import AdminDashboard from '../pages/admin/AdminDashboard';
import ProductModeration from '../pages/admin/ProductModeration';
import ArtisanVerification from '../pages/admin/ArtisanVerification';
import ManageUsers from '../pages/admin/ManageUsers';
import AllEnquiries from '../pages/admin/AllEnquiries';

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
    // If unauthorized, redirect to appropriate home
    return <Navigate to="/" replace />;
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
      </Route>

      {/* 3. Admin Governance Portal */}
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
      </Route>
    </Routes>
  );
};

export default AppRoutes;
