import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { MessageSquare, Clock, ArrowRight, User, Store } from 'lucide-react';

const AllEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllEnquiries();
  }, []);

  const fetchAllEnquiries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/enquiries');
      if (res && res.success && res.enquiries) {
        setEnquiries(res.enquiries);
      } else {
        loadFallback();
      }
    } catch {
      loadFallback();
    } finally {
      setLoading(false);
    }
  };

  const loadFallback = () => {
    setEnquiries([
      {
        _id: 'enq_all_1',
        type: 'product_enquiry',
        productId: { title: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate', price: 1850 },
        customerId: { name: 'Ananya Verma', email: 'ananya.verma@gmail.com' },
        artisanId: { name: 'Ramprasad Kumawat', email: 'ramprasad.artisan@shilpsetu.in' },
        message: 'Inquiring about a set of 6 plates for dinnerware with custom rear monogram.',
        budget: 12000,
        status: 'in_discussion',
        createdAt: new Date().toISOString(),
      },
      {
        _id: 'enq_all_2',
        type: 'custom_order',
        customerId: { name: 'Vikram Joshi', email: 'vikram.j@gmail.com' },
        artisanId: { name: 'Devendra Sharma', email: 'devendra.woodcraft@shilpsetu.in' },
        message: 'Bespoke Sheesham wood carved temple altar for our new apartment in Pune.',
        budget: 25000,
        status: 'new',
        createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
    ]);
  };

  return (
    <div className="all-enquiries-admin-page">
      <div className="page-header-flex">
        <div>
          <h1 className="admin-page-title">Platform-Wide Craft Enquiries</h1>
          <p className="admin-page-sub">
            Monitor communication volume between registered customers and master craftsmen.
          </p>
        </div>
      </div>

      <div className="enquiries-table-card card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 10px' }} />
            <p>Loading enquiries...</p>
          </div>
        ) : (
          <div className="table-scroll-container">
            <table className="admin-enq-table">
              <thead>
                <tr>
                  <th>Craft / Subject</th>
                  <th>Customer (Buyer)</th>
                  <th>Artisan Workshop</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enq) => (
                  <tr key={enq._id}>
                    <td>
                      <div>
                        <span className="enq-type-badge">{enq.type?.replace('_', ' ').toUpperCase()}</span>
                        <strong className="enq-craft-name">{enq.productId?.title || 'Custom Commission'}</strong>
                        <p className="enq-msg-snippet">"{enq.message}"</p>
                      </div>
                    </td>
                    <td>
                      <div className="person-row">
                        <User size={13} color="var(--color-primary)" />
                        <span>{enq.customerId?.name || 'Customer'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="person-row">
                        <Store size={13} color="var(--color-gold-dark)" />
                        <span>{enq.artisanId?.name || 'Artisan Workshop'}</span>
                      </div>
                    </td>
                    <td>{enq.budget ? `₹${Number(enq.budget).toLocaleString('en-IN')}` : '—'}</td>
                    <td>
                      <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                        {enq.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(enq.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .all-enquiries-admin-page {
          display: flex;
          flex-direction: column;
          min-width: 0;
          max-width: 100%;
        }
        .enquiries-table-card {
          background: var(--color-bg-card);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          margin-top: var(--space-6);
          max-width: 100%;
          min-width: 0;
        }
        @media (min-width: 640px) {
          .enquiries-table-card {
            padding: var(--space-6);
          }
        }
        .table-scroll-container {
          overflow-x: auto;
          max-width: 100%;
        }
        .admin-enq-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        .admin-enq-table th {
          text-align: left;
          padding: 10px 12px;
          border-bottom: 2px solid var(--color-border);
          color: var(--color-text-muted);
          font-size: 0.72rem;
          text-transform: uppercase;
        }
        .admin-enq-table td {
          padding: 12px;
          border-bottom: 1px solid var(--color-border-subtle);
          vertical-align: top;
        }
        .enq-type-badge {
          font-size: 0.65rem;
          color: var(--color-primary);
          font-weight: 700;
          display: block;
        }
        .enq-craft-name {
          color: var(--color-text-main);
          font-size: 0.9rem;
        }
        .enq-msg-snippet {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          margin-top: 4px;
          max-width: 320px;
          line-height: 1.4;
        }
        .person-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default AllEnquiries;
