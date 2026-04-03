import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';

const STATUS_LABELS = {
  new: { label: 'تم استلام طلبك', icon: '📋', color: 'text-blue-600', bg: 'bg-blue-50' },
  confirmed: { label: 'تم تأكيد طلبك', icon: '✅', color: 'text-green-600', bg: 'bg-green-50' },
  preparing: { label: 'جاري تحضير طلبك', icon: '👨‍🍳', color: 'text-orange-600', bg: 'bg-orange-50' },
  ready: { label: 'طلبك جاهز للاستلام!', icon: '🎉', color: 'text-purple-600', bg: 'bg-purple-50' },
  delivered: { label: 'تم استلام الطلب', icon: '⭐', color: 'text-gray-600', bg: 'bg-gray-50' },
  cancelled: { label: 'تم إلغاء الطلب', icon: '❌', color: 'text-red-600', bg: 'bg-red-50' },
};

const STORAGE_KEY = 'app_notifications';
const SEEN_STATUS_KEY = 'seen_order_statuses';

function loadNotifications() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function saveNotifications(notifs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
}

function loadSeenStatuses() {
  try { return JSON.parse(localStorage.getItem(SEEN_STATUS_KEY) || '{}'); } catch { return {}; }
}

function saveSeenStatuses(seen) {
  localStorage.setItem(SEEN_STATUS_KEY, JSON.stringify(seen));
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState(loadNotifications);
  const [open, setOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const prevOrdersRef = useRef({});
  const panelRef = useRef(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(setIsAuth);
  }, []);

  // Subscribe to order updates in real-time
  useEffect(() => {
    if (!isAuth) return;

    const initSubscription = async () => {
      try {
        const user = await base44.auth.me();
        const orders = await base44.entities.Order.filter({ created_by: user.email }, '-created_date', 20);
        const seen = loadSeenStatuses();

        orders.forEach(order => {
          prevOrdersRef.current[order.id] = order.status;
          if (!seen[order.id]) seen[order.id] = order.status;
        });
        saveSeenStatuses(seen);
      } catch {
        // silent
      }
    };

    initSubscription();

    // Subscribe to Order changes
    const unsubscribe = base44.entities.Order.subscribe((event) => {
      if (event.data?.created_by !== base44.auth.me?.email) return;

      const order = event.data;
      const prevStatus = prevOrdersRef.current[order.id];
      const currentStatus = order.status;
      const seen = loadSeenStatuses();

      if (prevStatus !== currentStatus && seen[order.id] !== currentStatus) {
        const info = STATUS_LABELS[currentStatus];
        if (info) {
          const newNotif = {
            id: `${order.id}-${currentStatus}-${Date.now()}`,
            orderId: order.id,
            orderNumber: order.order_number,
            status: currentStatus,
            label: info.label,
            icon: info.icon,
            color: info.color,
            bg: info.bg,
            time: new Date().toISOString(),
            read: false,
          };
          seen[order.id] = currentStatus;
          saveSeenStatuses(seen);
          setNotifications(prev => {
            const updated = [newNotif, ...prev].slice(0, 50);
            saveNotifications(updated);
            return updated;
          });
        }
        prevOrdersRef.current[order.id] = currentStatus;
      }
    });

    return () => unsubscribe();
  }, [isAuth]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const unread = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      saveNotifications(updated);
      return updated;
    });
  };

  const clearAll = () => {
    setNotifications([]);
    saveNotifications([]);
  };

  const handleOpen = () => {
    setOpen(v => !v);
    if (!open && unread > 0) markAllRead();
  };

  if (!isAuth) return null;

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={handleOpen}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-white/80 border border-gray-100 shadow-sm"
      >
        <Bell className="w-4.5 h-4.5 text-gray-600" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute -right-40 top-11 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden"
            style={{ direction: 'rtl' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <span className="font-bold text-gray-900 text-sm">الإشعارات</span>
              {notifications.length > 0 && (
                <button onClick={clearAll} className="text-[11px] text-gray-400 hover:text-red-400 transition-colors">
                  مسح الكل
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                  <Bell className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-sm">لا توجد إشعارات</p>
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 ${!n.read ? 'bg-orange-50/40' : ''}`}
                  >
                    <span className="text-lg mt-0.5">{n.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">{n.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">طلب #{n.orderNumber}</p>
                      <p className="text-[10px] text-gray-300 mt-0.5">
                        {new Date(n.time).toLocaleString('ar-SA', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    {!n.read && <div className="w-2 h-2 rounded-full bg-orange-500 mt-1 flex-shrink-0" />}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}