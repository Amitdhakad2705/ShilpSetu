import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import MobileHeader from '../components/layout/MobileHeader';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import Footer from '../components/layout/Footer';

const PublicLayout = () => {
  return (
    <div className="shilpsetu-app-shell">
      {/* Desktop & Tablet Navigation */}
      <Navbar />

      {/* Mobile Top Header */}
      <MobileHeader />

      {/* Main Page Body: has-bottom-nav adds safe padding for mobile bottom bar */}
      <main className="page-main-container has-bottom-nav">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (Customers & Public) */}
      <MobileBottomNav />

      {/* Global Footer */}
      <Footer />

      <style>{`
        .shilpsetu-app-shell {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .page-main-container {
          flex: 1;
        }
      `}</style>
    </div>
  );
};

export default PublicLayout;
