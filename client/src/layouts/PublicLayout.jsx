import React, { Suspense } from 'react';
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
        <Suspense
          fallback={
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }} />
            </div>
          }
        >
          <Outlet />
        </Suspense>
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
