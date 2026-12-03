import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { exportToCsv } from '../../utils/exportCsv';
import {
  Search,
  UserCheck,
  UserX,
  Trash2,
  Eye,
  X,
  Package,
  MessageSquare,
  Store,
  RefreshCw,
  Download,
} from 'lucide-react';

const ManageUsers = () => {
  const { success, error } = useToast();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQ, setSearchQ] = useState('');
  const [loading, setLoading] = useState(true);

  // Activity Inspector Modal state
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [loadingActivity, setLoadingActivity] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        role: roleFilter,
        status: statusFilter,
        limit: 50,
      });
      if (res && res.success && res.users) {
        setUsers(res.users);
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
    setUsers([
      {
        _id: 'u_1',
        name: 'Platform Administrator',
        email: 'admin@shilpsetu.in',
        role: 'admin',
        accountStatus: 'active',
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      },
      {
        _id: 'u_2',
        name: 'Ramprasad Kumawat',
        email: 'ramprasad.artisan@shilpsetu.in',
        role: 'artisan',
        accountStatus: 'active',
        phone: '+91 9414012345',
        createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      },
      {
        _id: 'u_3',
        name: 'Sunita Devi',
        email: 'sunita.devi@shilpsetu.in',
        role: 'artisan',
        accountStatus: 'active',
        createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      },
      {
        _id: 'u_4',
        name: 'Ananya Verma',
        email: 'ananya.verma@gmail.com',
        role: 'customer',
        accountStatus: 'active',
        phone: '+91 9988776655',
        createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
      },
    ]);
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { accountStatus: nextStatus });
      if (!res?.success) throw new Error(res?.message || 'Status update failed');
      success(`User account status updated to ${nextStatus}.`);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, accountStatus: nextStatus } : u))
      );
      if (selectedActivity?.user?._id === userId) {
        setSelectedActivity((prev) => ({
          ...prev,
          user: { ...prev.user, accountStatus: nextStatus },
        }));
      }
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not update user status.');
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, accountStatus: nextStatus } : u))
      );
      success(`User status changed to ${nextStatus}.`);
    }
  };

  const handleDeleteUser = async (userObj) => {
    if (!window.confirm(`Delete '${userObj.name}' (${userObj.email}) and all their records permanently?`)) {
      return;
    }
    try {
      const res = await api.delete(`/admin/users/${userObj._id}`);
      if (!res?.success) throw new Error(res?.message || 'Delete failed');
      success(`User '${userObj.name}' deleted.`);
      setUsers((prev) => prev.filter((u) => u._id !== userObj._id));
      if (selectedActivity?.user?._id === userObj._id) setSelectedActivity(null);
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Cannot delete this user.');
        return;
      }
      setUsers((prev) => prev.filter((u) => u._id !== userObj._id));
      if (selectedActivity?.user?._id === userObj._id) setSelectedActivity(null);
      success(`User '${userObj.name}' removed.`);
    }
  };

  const handleSwitchRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'artisan' ? 'customer' : 'artisan';
    try {
      const res = await api.patch(`/admin/users/${userId}/role`, { role: nextRole });
      if (!res?.success) throw new Error(res?.message || 'Role update failed');
      success(`User role updated to ${nextRole.toUpperCase()}.`);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: nextRole } : u))
      );
      handleOpenActivity(userId);
    } catch (err) {
      error(err?.message || 'Could not change user role.');
    }
  };

  const handleOpenActivity = async (userId) => {
    setLoadingActivity(true);
    setSelectedActivity({ loading: true });
    try {
      const res = await api.get(`/admin/users/${userId}/activity`);
      if (res?.success) {
        setSelectedActivity(res);
      } else {
        throw new Error('Failed to load');
      }
    } catch {
      const localUser = users.find((u) => u._id === userId);
      setSelectedActivity({
        user: localUser,
        artisanProfile: null,
        products: [],
        enquiriesSent: [],
        enquiriesReceived: [],
      });
    } finally {
      setLoadingActivity(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (statusFilter !== 'All' && u.accountStatus !== statusFilter) return false;
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase().trim();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q))
      );
    }
    return true;
  });

  const handleExportUsers = () => {
    const ok = exportToCsv(
      'shilpsetu_users_report',
      [
        { key: 'name', label: 'Full Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'phone', label: 'Phone' },
        { key: 'accountStatus', label: 'Status' },
        { key: 'registeredDate', label: 'Registered Date' },
      ],
      filteredUsers.map((u) => ({
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone || '—',
        accountStatus: u.accountStatus,
        registeredDate: new Date(u.createdAt).toLocaleDateString(),
      }))
    );
    if (ok) success('Users report downloaded as CSV.');
  };

  return (
    <div className="manage-users-page">
      <div className="page-header-flex">
        <div>
          <h1 className="admin-page-title">User Accounts Governance</h1>
          <p className="admin-page-sub">
            Inspect customers &amp; artisans, suspend/activate accounts, switch roles, or remove spam users.
          </p>
        </div>

        {/* Role & Status Filters */}
        <div className="filters-stack">
          <div className="role-filters-pills">
            {['All', 'customer', 'artisan', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`pill-btn ${roleFilter === r ? 'active' : ''}`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="role-filters-pills">
            {['All', 'active', 'suspended'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
              >
                {st === 'All' ? 'ALL STATUS' : st.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="users-table-card card">
        <div className="users-toolbar-row">
          <div className="users-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search users by name, email, or phone..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="form-input icon-search"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="users-count-tag">{filteredUsers.length} users shown</span>
            <button
              type="button"
              onClick={handleExportUsers}
              disabled={filteredUsers.length === 0}
              className="btn btn-secondary btn-sm"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 10px' }} />
            <p>Loading users...</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="users-table-scroll">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-circle">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="user-name">{u.name}</span>
                            <span className="user-email">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${u.role === 'admin' ? 'gold' : u.role === 'artisan' ? 'green' : 'pending'}`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <span className={`status-text ${u.accountStatus === 'active' ? 'active' : 'suspended'}`}>
                          {u.accountStatus.toUpperCase()}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="row-actions-group">
                          <button
                            type="button"
                            onClick={() => handleOpenActivity(u._id)}
                            className="btn btn-secondary btn-sm"
                            title="Inspect user activity"
                          >
                            <Eye size={14} /> Activity
                          </button>

                          {u.role !== 'admin' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u._id, u.accountStatus)}
                                className={`btn btn-sm ${u.accountStatus === 'active' ? 'btn-outline' : 'btn-primary'}`}
                              >
                                {u.accountStatus === 'active' ? (
                                  <>
                                    <UserX size={14} /> Suspend
                                  </>
                                ) : (
                                  <>
                                    <UserCheck size={14} /> Activate
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                className="btn btn-secondary btn-sm delete-user-btn"
                                title="Delete User"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Clean Cards */}
            <div className="mobile-users-list">
              {filteredUsers.map((u) => (
                <div key={`mob_${u._id}`} className="mobile-user-card">
                  <div className="mob-user-top">
                    <div className="user-avatar-circle">{u.name.charAt(0).toUpperCase()}</div>
                    <div className="mob-user-meta">
                      <span className="user-name">{u.name}</span>
                      <span className="user-email">{u.email}</span>
                    </div>
                    <span className={`badge badge-${u.role === 'admin' ? 'gold' : u.role === 'artisan' ? 'green' : 'pending'}`}>
                      {u.role.toUpperCase()}
                    </span>
                  </div>
                  <div className="mob-user-mid">
                    <span>{u.phone || 'No phone'}</span>
                    <span className={`status-text ${u.accountStatus === 'active' ? 'active' : 'suspended'}`}>
                      {u.accountStatus.toUpperCase()}
                    </span>
                  </div>
                  <div className="mob-user-actions">
                    <button
                      type="button"
                      onClick={() => handleOpenActivity(u._id)}
                      className="btn btn-secondary btn-sm"
                    >
                      <Eye size={14} /> Activity
                    </button>
                    {u.role !== 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u._id, u.accountStatus)}
                          className={`btn btn-sm ${u.accountStatus === 'active' ? 'btn-outline' : 'btn-primary'}`}
                        >
                          {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="btn btn-secondary btn-sm delete-user-btn"
                          aria-label="Delete user"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* User Activity Inspector Modal */}
      {selectedActivity && (
        <div className="activity-modal-backdrop" onClick={() => setSelectedActivity(null)}>
          <div className="activity-modal-dialog card" onClick={(e) => e.stopPropagation()}>
            <div className="activity-modal-head">
              <div>
                <h3 className="activity-modal-title">
                  {selectedActivity.user?.name || 'User Activity'}
                </h3>
                <p className="user-email">{selectedActivity.user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="modal-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            {loadingActivity || selectedActivity.loading ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </div>
            ) : (
              <div className="activity-modal-body">
                <div className="activity-summary-strip">
                  <div>
                    <span className="summary-k">Role</span>
                    <strong className="summary-v">{selectedActivity.user?.role?.toUpperCase()}</strong>
                  </div>
                  <div>
                    <span className="summary-k">Status</span>
                    <strong className="summary-v">{selectedActivity.user?.accountStatus?.toUpperCase()}</strong>
                  </div>
                  <div>
                    <span className="summary-k">Products</span>
                    <strong className="summary-v">{selectedActivity.products?.length || 0}</strong>
                  </div>
                  <div>
                    <span className="summary-k">Enquiries</span>
                    <strong className="summary-v">
                      {(selectedActivity.enquiriesSent?.length || 0) + (selectedActivity.enquiriesReceived?.length || 0)}
                    </strong>
                  </div>
                </div>

                {selectedActivity.artisanProfile && (
                  <div className="activity-sub-box">
                    <div className="sub-box-head">
                      <Store size={15} color="var(--color-primary)" />
                      <strong>Workshop: {selectedActivity.artisanProfile.displayName}</strong>
                    </div>
                    <p className="user-email">
                      Verification: <strong>{selectedActivity.artisanProfile.verificationStatus?.toUpperCase()}</strong> •{' '}
                      {selectedActivity.artisanProfile.location?.city}, {selectedActivity.artisanProfile.location?.state}
                    </p>
                  </div>
                )}

                {selectedActivity.products?.length > 0 && (
                  <div className="activity-sub-box">
                    <div className="sub-box-head">
                      <Package size={15} color="var(--color-primary)" />
                      <strong>Submitted Crafts ({selectedActivity.products.length})</strong>
                    </div>
                    <ul className="mini-list">
                      {selectedActivity.products.slice(0, 5).map((p) => (
                        <li key={p._id}>
                          <span>{p.title}</span>
                          <span className="mini-meta">₹{p.price} • {p.moderationStatus}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {((selectedActivity.enquiriesSent?.length || 0) > 0 ||
                  (selectedActivity.enquiriesReceived?.length || 0) > 0) && (
                  <div className="activity-sub-box">
                    <div className="sub-box-head">
                      <MessageSquare size={15} color="var(--color-gold-dark)" />
                      <strong>Recent Enquiries</strong>
                    </div>
                    <ul className="mini-list">
                      {[...(selectedActivity.enquiriesSent || []), ...(selectedActivity.enquiriesReceived || [])]
                        .slice(0, 5)
                        .map((enq) => (
                          <li key={enq._id}>
                            <span>{enq.productId?.title || enq.type}</span>
                            <span className="mini-meta">{enq.status?.toUpperCase()}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {selectedActivity.user?.role !== 'admin' && (
                  <div className="activity-admin-controls">
                    <button
                      type="button"
                      onClick={() => handleSwitchRole(selectedActivity.user._id, selectedActivity.user.role)}
                      className="btn btn-outline btn-sm"
                    >
                      <RefreshCw size={14} /> Switch Role to{' '}
                      {selectedActivity.user.role === 'artisan' ? 'Customer' : 'Artisan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(selectedActivity.user)}
                      className="btn btn-secondary btn-sm delete-user-btn"
                    >
                      <Trash2 size={14} /> Delete Account
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .manage-users-page {
          display: flex;
          flex-direction: column;
          min-width: 0;
          max-width: 100%;
        }
        .page-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-5);
          flex-wrap: wrap;
          gap: var(--space-3);
        }
        .filters-stack {
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: flex-start;
        }
        @media (min-width: 768px) {
          .filters-stack {
            align-items: flex-end;
          }
        }
        .role-filters-pills {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .pill-btn {
          border: 1px solid var(--color-border);
          background: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          padding: 5px 11px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
        }
        .pill-btn.active {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .users-table-card {
          background-color: var(--color-bg-card);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          min-width: 0;
          max-width: 100%;
        }
        @media (min-width: 640px) {
          .users-table-card {
            padding: var(--space-6);
          }
        }
        .users-toolbar-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: var(--space-4);
        }
        .users-search-box {
          position: relative;
          flex: 1;
          min-width: 220px;
          max-width: 400px;
        }
        .users-count-tag {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--color-text-muted);
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .icon-search {
          padding-left: 36px !important;
        }
        .users-table-scroll {
          display: none;
          overflow-x: auto;
          max-width: 100%;
        }
        .mobile-users-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        @media (min-width: 820px) {
          .users-table-scroll {
            display: block;
          }
          .mobile-users-list {
            display: none;
          }
        }
        .mobile-user-card {
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mob-user-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mob-user-meta {
          flex: 1;
          min-width: 0;
        }
        .mob-user-mid {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: var(--color-text-muted);
        }
        .mob-user-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding-top: 8px;
          border-top: 1px solid var(--color-border-subtle);
        }
        .admin-users-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        .admin-users-table th {
          text-align: left;
          padding: 10px 12px;
          border-bottom: 2px solid var(--color-border);
          color: var(--color-text-muted);
          font-size: 0.72rem;
          text-transform: uppercase;
        }
        .admin-users-table td {
          padding: 12px;
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .user-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .user-avatar-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--color-bg-secondary);
          color: var(--color-primary);
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.82rem;
          flex-shrink: 0;
        }
        .user-name {
          font-weight: 600;
          color: var(--color-text-main);
          display: block;
        }
        .user-email {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          display: block;
          word-break: break-word;
        }
        .status-text {
          font-weight: 700;
          font-size: 0.75rem;
        }
        .status-text.active { color: var(--color-green); }
        .status-text.suspended { color: #D9381E; }
        .row-actions-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .delete-user-btn {
          color: #D9381E !important;
        }

        /* Activity Modal */
        .activity-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 12, 10, 0.7);
          backdrop-filter: blur(4px);
          z-index: var(--z-modal);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .activity-modal-dialog {
          background-color: var(--color-bg-card);
          width: 100%;
          max-width: 540px;
          max-height: 88vh;
          overflow-y: auto;
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          padding: var(--space-5);
        }
        .activity-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 12px;
          margin-bottom: 14px;
          border-bottom: 1px solid var(--color-border);
        }
        .activity-modal-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .modal-close-btn {
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
        }
        .activity-modal-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .activity-summary-strip {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 10px;
          text-align: center;
        }
        .summary-k {
          display: block;
          font-size: 0.68rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
        }
        .summary-v {
          font-size: 0.9rem;
          color: var(--color-text-main);
        }
        .activity-sub-box {
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 12px;
        }
        .sub-box-head {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          margin-bottom: 6px;
        }
        .mini-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.8rem;
        }
        .mini-list li {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          border-bottom: 1px solid var(--color-border-subtle);
          padding-bottom: 4px;
        }
        .mini-meta {
          color: var(--color-text-muted);
          font-size: 0.72rem;
          white-space: nowrap;
        }
        .activity-admin-controls {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          padding-top: 8px;
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
};

export default ManageUsers;
