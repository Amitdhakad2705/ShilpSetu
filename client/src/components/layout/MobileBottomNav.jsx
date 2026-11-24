import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Heart, MessageSquare, User } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

const MobileBottomNav = () => {
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isArtisan, isAdmin } = useAuth();

  // Dynamic account destination based on role
  const accountPath = !isAuthenticated
    ? '/login'
    : isAdmin
    ? '/admin/dashboard'
    : isArtisan
    ? '/artisan/dashboard'
    : '/customer/dashboard';

  return (
    <nav className="mobile-bottom-nav visible-mobile" aria-label="Customer Mobile Bottom Navigation">
      <NavLink
        to="/"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        end
      >
        <Home size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <Compass size={20} />
        <span>Explore</span>
      </NavLink>

      <NavLink
        to="/wishlist"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <div style={{ position: 'relative' }}>
          <Heart size={20} />
          {wishlistCount > 0 && (
            <span className="bottom-nav-badge">{wishlistCount}</span>
          )}
        </div>
        <span>Wishlist</span>
      </NavLink>

      <NavLink
        to={isAuthenticated ? '/customer/enquiries' : '/login'}
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <MessageSquare size={20} />
        <span>Enquiries</span>
      </NavLink>

      <NavLink
        to={accountPath}
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <User size={20} />
        <span>{isAuthenticated ? 'Account' : 'Login'}</span>
      </NavLink>

      <style>{`
        .bottom-nav-badge {
          position: absolute;
          top: -4px;
          right: -8px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.55rem;
          font-weight: 700;
          min-width: 14px;
          height: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </nav>
  );
};

export default MobileBottomNav;
