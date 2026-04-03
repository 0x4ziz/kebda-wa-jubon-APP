import React, { useState, useEffect } from 'react';
import PullToRefresh from '../components/PullToRefresh';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/lib/languageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Clock, MapPin, XCircle, AlertTriangle, Search, X, Star } from 'lucide-react';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import OrderStatusTimeline from '../components/order/OrderStatusTimeline';
import ReviewForm from '../components/order/ReviewForm';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const CANCELLABLE_STATUSES = ['new'];
const NON_CANCELLABLE_STATUSES = ['confirmed', 'preparing', 'ready', 'delivered', 'out_for_delivery', 'cancelled'];

const playNotificationSound = () => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  } catch (e) {
    console.log('Sound notification failed:', e);
  }
};

const showBrowserNotification = (title, message) => {
  if ('Notification' in window) {
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, { body: message, icon: '🔔', badge: '🔔' });
      } catch (e) {
        console.log('Notification failed:', e);
        toast.info(message);
      }
    }
  }
};

export default function Orders() {
  const queryClient = useQueryClient();
  const { lang } = useLanguage();
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [reviewingOrderId, setReviewingOrderId] = useState(null);
  const [reviewedOrderIds, setReviewedOrderIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('reviewedOrders') || '[]'); } catch { return []; }
  });

  const getGuestPhone = () => {
    try { return JSON.parse(localStorage.getItem('guestUser') || '{}').phone || ''; } catch { return ''; }
  };

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const phone = getGuestPhone();
      if (!phone) return [];
      return base44.entities.Order.filter({ customer_phone: phone }, '-created_date', 50);
    },
  });

  // Real-time order status updates with notifications
  React.useEffect(() => {
    const playSound = () => {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
      } catch (e) {}
    };

    const guestPhone = getGuestPhone();
    const unsubscribe = base44.entities.Order.subscribe((event) => {
      if (event.type === 'update') {
        if (event.data.customer_phone === guestPhone && ['confirmed', 'preparing', 'ready', 'delivered'].includes(event.data.status)) {
          playSound();
          const statusLabels = lang === 'en'
            ? { confirmed: 'Confirmed', preparing: 'Preparing', ready: 'Ready for Pickup', delivered: 'Delivered' }
            : { confirmed: 'مؤكد', preparing: 'قيد التحضير', ready: 'جاهز للاستلام', delivered: 'تم الاستلام' };
          const message = lang === 'en'
            ? `Your order #${event.data.order_number} is now ${statusLabels[event.data.status]}`
            : `طلبك #${event.data.order_number} الآن ${statusLabels[event.data.status]}`;
          toast.success(lang === 'en' ? '✨ Order Update' : '✨ تحديث الطلب', { description: message });
          showBrowserNotification(lang === 'en' ? 'Order Update' : 'تحديث الطلب', message);
        }
        queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      }
    });
    return unsubscribe;
  }, [queryClient]);

  const cancelMutation = useMutation({
    mutationFn: (orderId) => base44.entities.Order.update(orderId, { status: 'cancelled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      toast.success(lang === 'en' ? 'Order Cancelled' : 'تم إلغاء الطلب', { description: lang === 'en' ? 'The branch has been notified.' : 'سيتم إشعار الفرع بالإلغاء' });
      setOrderToCancel(null);
    },
  });

  // Request notification permission on mount
  React.useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    }
  }, []);

  const canCancel = (status) => CANCELLABLE_STATUSES.includes(status);

  const handleReviewSubmitted = (orderId) => {
    const updated = [...reviewedOrderIds, orderId];
    setReviewedOrderIds(updated);
    localStorage.setItem('reviewedOrders', JSON.stringify(updated));
    setReviewingOrderId(null);
  };

  const STATUS_FILTERS = lang === 'en' ? [
    { value: 'all', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ] : [
    { value: 'all', label: 'الكل' },
    { value: 'new', label: 'جديد' },
    { value: 'confirmed', label: 'مؤكد' },
    { value: 'preparing', label: 'قيد التحضير' },
    { value: 'ready', label: 'جاهز' },
    { value: 'delivered', label: 'تم الاستلام' },
    { value: 'cancelled', label: 'ملغاة' },
  ];

  const filteredOrders = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q ||
      (o.order_number || '').toLowerCase().includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const handleRefresh = () => refetch();

  return (
    <PullToRefresh onRefresh={handleRefresh}>
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="sticky top-0 z-30 glass-effect px-5 pt-5 pb-3 border-b border-gray-100 space-y-3">
        <h1 className="font-extrabold text-xl text-gray-900">{lang === 'en' ? 'My Orders' : 'طلباتي'}</h1>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang === 'en' ? 'Search by order number or name...' : 'ابحث برقم الطلب أو الاسم...'}
            className="w-full pr-9 pl-8 h-9 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 text-right"
            dir="rtl"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                statusFilter === f.value
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4 space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-36 animate-pulse" />
          ))
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8 text-orange-300" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">{lang === 'en' ? 'No orders found' : 'لا توجد طلبات'}</h3>
            <p className="text-gray-400 text-sm">{search || statusFilter !== 'all' ? (lang === 'en' ? 'Try changing the filter or search' : 'جرّب تغيير الفلتر أو البحث') : (lang === 'en' ? 'Your orders will appear here' : 'طلباتك ستظهر هنا')}</p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredOrders.map((order, i) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`bg-white rounded-2xl p-4 shadow-sm border ${
                  order.status === 'cancelled' ? 'border-red-100 opacity-70' : 'border-gray-50'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-xs font-mono text-gray-400">#{order.order_number}</span>
                </div>

                {/* Status Timeline */}
                <div className="mb-3">
                  <OrderStatusTimeline status={order.status} />
                </div>

                {/* Branch info */}
                {order.branch_name && (
                  <div className="flex items-center gap-1.5 text-xs text-orange-600 font-medium mb-2 bg-orange-50 rounded-lg px-2.5 py-1.5">
                    <MapPin className="w-3 h-3" />
                    {lang === 'en' ? 'Pickup from:' : 'استلام من:'} {order.branch_name}
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5">
                   {order.items?.map((item, idx) => (
                     <div key={idx}>
                       <div className="flex justify-between text-sm">
                         <span className="text-gray-500">{(item.price * item.quantity).toFixed(2)} {lang === 'en' ? 'SAR' : 'ر.س'}</span>
                         <span className="text-gray-700">{lang === 'en' && item.name_en ? item.name_en : item.name_ar} × {item.quantity}</span>
                       </div>
                       {item.additions && item.additions.length > 0 && (
                         <div className="text-xs text-gray-400 pr-2 mt-0.5">
                           {item.additions.join(' • ')}
                         </div>
                       )}
                     </div>
                   ))}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-100 mt-3 pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-gray-400 text-xs">
                    <Clock className="w-3 h-3" />
                    <span>{order.created_date ? format(new Date(order.created_date), 'yyyy/MM/dd - HH:mm') : ''}</span>
                  </div>
                  <span className="text-orange-600 font-extrabold">{order.total?.toFixed(2)} {lang === 'en' ? 'SAR' : 'ر.س'}</span>
                </div>

                {/* Cancel Button */}
                {canCancel(order.status) && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setOrderToCancel(order)}
                    className="mt-3 w-full flex items-center justify-center gap-2 text-red-500 text-xs font-semibold border border-red-100 bg-red-50 rounded-xl py-2.5 hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Cancel Order' : 'إلغاء الطلب'}
                  </motion.button>
                )}

                {/* Non-cancellable message */}
                {order.status === 'ready' && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    {lang === 'en' ? 'Order is ready for pickup – cannot cancel' : 'الطلب جاهز للاستلام – لا يمكن الإلغاء'}
                  </div>
                )}

                {/* Review button for delivered orders */}
                {order.status === 'delivered' && !reviewedOrderIds.includes(order.id) && reviewingOrderId !== order.id && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setReviewingOrderId(order.id)}
                    className="mt-3 w-full flex items-center justify-center gap-2 text-orange-500 text-xs font-semibold border border-orange-200 bg-orange-50 rounded-xl py-2.5 hover:bg-orange-100 transition-colors"
                  >
                    <Star className="w-3.5 h-3.5 fill-orange-400" />
                    {lang === 'en' ? 'Rate this order' : 'قيّم هذا الطلب'}
                  </motion.button>
                )}

                {order.status === 'delivered' && reviewedOrderIds.includes(order.id) && (
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-green-600 bg-green-50 rounded-xl py-2">
                    <Star className="w-3 h-3 fill-green-500 text-green-500" />
                    {lang === 'en' ? 'Thanks for your review!' : 'شكراً على تقييمك!'}
                  </div>
                )}

                {reviewingOrderId === order.id && (
                  <ReviewForm
                    order={order}
                    onClose={() => setReviewingOrderId(null)}
                    onSubmitted={() => handleReviewSubmitted(order.id)}
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      </div>

      {/* Confirm Cancel Dialog */}
      <AlertDialog open={!!orderToCancel} onOpenChange={() => setOrderToCancel(null)}>
        <AlertDialogContent style={{ direction: 'rtl' }}>
          <AlertDialogHeader>
            <AlertDialogTitle>{lang === 'en' ? 'Cancel Order' : 'إلغاء الطلب'}</AlertDialogTitle>
            <AlertDialogDescription>
              {lang === 'en' ? 'Are you sure you want to cancel order' : 'هل أنت متأكد من إلغاء الطلب رقم'}{' '}
              <span className="font-bold text-gray-900">#{orderToCancel?.order_number}</span>?
              <br />
              {lang === 'en' ? 'The branch will be notified immediately.' : 'سيتم إشعار الفرع فوراً بالإلغاء.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={() => cancelMutation.mutate(orderToCancel?.id)}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {lang === 'en' ? 'Yes, Cancel' : 'نعم، إلغاء الطلب'}
            </AlertDialogAction>
            <AlertDialogCancel>{lang === 'en' ? 'Go Back' : 'تراجع'}</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PullToRefresh>
  );
}