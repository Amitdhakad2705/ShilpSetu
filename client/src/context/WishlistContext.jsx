import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load wishlist on auth change
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!isAuthenticated) {
        // Load guest wishlist from localStorage
        const local = localStorage.getItem('shilpsetu_guest_wishlist');
        if (local) {
          try {
            setWishlist(JSON.parse(local));
          } catch {
            setWishlist([]);
          }
        }
        return;
      }

      setLoading(true);
      try {
        const res = await api.get('/wishlist');
        if (res && res.success) {
          setWishlist(res.wishlist || []);
        }
      } catch {
        // Fallback to local storage if API is offline
        const local = localStorage.getItem('shilpsetu_guest_wishlist');
        if (local) {
          try {
            setWishlist(JSON.parse(local));
          } catch {
            setWishlist([]);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [isAuthenticated, user?.id]);

  const addToWishlist = async (product) => {
    // Optimistic update
    const exists = wishlist.some((item) => (item._id || item.id) === (product._id || product.id));
    if (exists) return;

    const nextWishlist = [...wishlist, product];
    setWishlist(nextWishlist);
    localStorage.setItem('shilpsetu_guest_wishlist', JSON.stringify(nextWishlist));

    if (isAuthenticated) {
      try {
        await api.post(`/wishlist/${product._id || product.id}`);
      } catch {
        // Offline handling
      }
    }
  };

  const removeFromWishlist = async (productId) => {
    const nextWishlist = wishlist.filter(
      (item) => (item._id || item.id) !== productId
    );
    setWishlist(nextWishlist);
    localStorage.setItem('shilpsetu_guest_wishlist', JSON.stringify(nextWishlist));

    if (isAuthenticated) {
      try {
        await api.delete(`/wishlist/${productId}`);
      } catch {
        // Offline handling
      }
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item.id) === productId);
  };

  const toggleWishlist = (product) => {
    const id = product._id || product.id;
    if (isInWishlist(id)) {
      removeFromWishlist(id);
      return false; // Removed
    } else {
      addToWishlist(product);
      return true; // Added
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        loading,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
};

export default WishlistContext;
