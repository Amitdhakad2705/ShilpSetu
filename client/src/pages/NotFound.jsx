import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, AlertCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container" style={{ padding: '100px 16px', textAlign: 'center', minHeight: '60vh' }}>
      <div className="empty-state" style={{ maxWidth: '520px', margin: '0 auto' }}>
        <div className="empty-state-icon" style={{ width: '80px', height: '80px' }}>
          <AlertCircle size={40} />
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', marginBottom: '8px' }}>
          Craft Page Not Found
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
          The traditional artifact, workshop, or page you were looking for seems to have moved or does not exist.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={18} /> Return Home
          </Link>
          <Link to="/explore" className="btn btn-secondary">
            <Compass size={18} /> Explore Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
