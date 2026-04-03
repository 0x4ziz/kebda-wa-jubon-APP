import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCircle2, Package, XCircle, ChefHat } from 'lucide-react';
import { format } from 'date-fns';

const statusIcons = {
  new: Bell,
  confirmed: CheckCircle2,
  preparing: ChefHat,
  ready: Package,
  cancelled: XCircle,
};

const statusColors = {
  new: 'text-blue-500 bg-blue-50',
  confirmed: 'text-green-500 bg-green-50',
  preparing: 'text-yellow-500 bg-yellow-50',
  ready: 'text-emerald-500 bg-emerald-50',
  cancelled: 'text-red-500 bg-red-50',
};

const statusLabels = {
  new: 'طلب جديد',
  confirmed: 'تم التأكيد',
  preparing: 'قيد التحضير',
  ready: 'جاهز للاستلام',
  cancelled: 'تم الإلغاء',
};

export default function NotificationPanel({ notifications, onClose, onClear }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
      style={{ direction: 'rtl' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
        <span className="font-bold text-sm text-gray-800">الإشعارات</span>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              onClick={onClear}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              مسح الكل
            </button>
          )}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-10 text-center text-gray-400 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            لا توجد إشعارات
          </div>
        ) : (
          <AnimatePresence>
            {notifications.map((n) => {
              const Icon = statusIcons[n.status] || Bell;
              const colorClass = statusColors[n.status] || 'text-gray-500 bg-gray-50';
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{statusLabels[n.status] || n.status}</p>
                    <p className="text-xs text-gray-300 mt-0.5">{format(new Date(n.time), 'HH:mm')}</p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}