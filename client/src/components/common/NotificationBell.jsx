import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const NotificationBell = ({ compact = false }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const bellRef = useRef(null);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('shilpsetu_token');
    if (!isAuthenticated || !token || token.startsWith('mock_')) return;
    try {
      const res = await api.get('/notifications');
      if (res?.success) {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch {
      // Silent fail in background polling
    }
  };

  useEffect(() => {
    fetchNotifications();
    if (!isAuthenticated) return undefined;
    const timer = setInterval(fetchNotifications, 45000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated) return null;

  const handleOpenNotification = async (notif) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      api.patch(`/notifications/${notif._id}/read`).catch(() => {});
    }
    setOpen(false);
    if (notif.link) navigate(notif.link);
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    api.patch('/notifications/read-all').catch(() => {});
  };

  return (
    <div className="notif-bell-wrap" ref={bellRef}>
      <button
        type="button"
        className={`notif-bell-btn ${compact ? 'compact' : ''}`}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) fetchNotifications();
        }}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="notif-badge-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown-panel">
          <div className="notif-panel-head">
            <strong>Notifications</strong>
            {unreadCount > 0 && (
              <button type="button" className="notif-mark-all-btn" onClick={handleMarkAllRead}>
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          <div className="notif-list-scroll">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  className={`notif-item-row ${n.isRead ? 'read' : 'unread'}`}
                  onClick={() => handleOpenNotification(n)}
                >
                  <div className="notif-item-title">{n.title}</div>
                  <div className="notif-item-msg">{n.message}</div>
                  <div className="notif-item-time">
                    {new Date(n.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </div>
                </button>
              ))
            ) : (
              <div className="notif-empty-state">You are all caught up!</div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .notif-bell-wrap {
          position: relative;
          display: inline-flex;
          align-items: center;
        }
        .notif-bell-btn {
          position: relative;
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: 1px solid var(--color-border);
          background: var(--color-bg-card);
          color: var(--color-text-main);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
        }
        .notif-bell-btn:hover {
          border-color: var(--color-primary);
        }
        .notif-badge-dot {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }
        .notif-dropdown-panel {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: min(330px, 88vw);
          background: var(--color-bg-card);
          color: var(--color-text-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.22);
          z-index: 1200;
          overflow: hidden;
        }
        .notif-panel-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 14px;
          border-bottom: 1px solid var(--color-border);
          font-size: 0.88rem;
        }
        .notif-mark-all-btn {
          background: transparent;
          border: none;
          color: var(--color-primary);
          font-size: 0.74rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }
        .notif-list-scroll {
          max-height: 320px;
          overflow-y: auto;
        }
        .notif-item-row {
          width: 100%;
          text-align: left;
          padding: 10px 14px;
          border: none;
          border-bottom: 1px solid var(--color-border);
          background: var(--color-bg-card);
          color: var(--color-text-main);
          cursor: pointer;
          display: block;
        }
        .notif-item-row.unread {
          background: rgba(196, 151, 70, 0.1);
        }
        .notif-item-row:hover {
          background: var(--color-bg-secondary);
        }
        .notif-item-title {
          font-size: 0.82rem;
          font-weight: 700;
          margin-bottom: 2px;
        }
        .notif-item-msg {
          font-size: 0.78rem;
          color: var(--color-text-secondary);
          line-height: 1.4;
        }
        .notif-item-time {
          font-size: 0.68rem;
          color: var(--color-text-muted);
          margin-top: 4px;
        }
        .notif-empty-state {
          padding: 24px 16px;
          text-align: center;
          font-size: 0.82rem;
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  );
};

export default NotificationBell;
