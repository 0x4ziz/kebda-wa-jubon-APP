import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Package, Clock, ChefHat, CheckCircle2, RefreshCw,
  MapPin, XCircle, BellRing, Star, Search, Download,
  TrendingUp, Users, Filter, LogOut, Banknote, Printer,
  Power, PowerOff
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import NotificationPanel from '../components/dashboard/NotificationPanel';
import OrderStatusStepper from '../components/dashboard/OrderStatusStepper';
import { format } from 'date-fns';
import { toast } from 'sonner';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

const STATUS_CONFIG = {
  new:       { label: 'جديد',          color: 'bg-blue-500',   light: 'bg-blue-50 text-blue-700 border-blue-200',   dot: 'bg-blue-500' },
  confirmed: { label: 'مؤكد',          color: 'bg-violet-500', light: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-500' },
  preparing: { label: 'قيد التحضير',   color: 'bg-amber-500',  light: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  ready:     { label: 'جاهز',          color: 'bg-emerald-500',light: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  delivered: { label: 'تم الاستلام',   color: 'bg-green-600',  light: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-600' },
  cancelled: { label: 'ملغي',          color: 'bg-red-500',    light: 'bg-red-50 text-red-600 border-red-200',      dot: 'bg-red-500' },
};

const statusFilters = [
  { value: 'all',       label: 'النشطة' },
  { value: 'new',       label: 'جديد' },
  { value: 'confirmed', label: 'مؤكد' },
  { value: 'preparing', label: 'قيد التحضير' },
  { value: 'ready',     label: 'جاهز' },
  { value: 'delivered', label: 'تم الاستلام' },
  { value: 'cancelled', label: 'ملغاة' },
];

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfg.light}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, gradient, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl p-5 shadow-sm border border-white/10 bg-[#1C1F28] group hover:border-white/20 transition-all"
    >
      <div className={`absolute inset-0 opacity-10 group-hover:opacity-15 transition-opacity ${gradient}`} />
      <div className="relative">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${gradient}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <p className="text-3xl font-black text-white tabular-nums">{value}</p>
        <p className="text-xs font-medium text-gray-500 mt-1">{label}</p>
      </div>
    </motion.div>
  );
}

export default function BranchDashboard() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentBranch, setCurrentBranch] = useState(null);
  const [branchAuth, setBranchAuth] = useState(null);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const queryClient = useQueryClient();

  // Auth check: redirect to login if not authenticated
  useEffect(() => {
    const session = sessionStorage.getItem('branchAuth');
    if (!session) {
      navigate('/BranchLogin');
      return;
    }
    setBranchAuth(JSON.parse(session));
  }, []);

  const { data: allBranches = [] } = useQuery({
    queryKey: ['allBranches'],
    queryFn: () => base44.entities.Branch.list(),
    enabled: !!branchAuth,
    onSuccess: (branches) => {
      // Auto-match the logged-in branch by dashboard_username
      if (branchAuth && !currentBranch) {
        const matched = branches.find(b => b.dashboard_username === branchAuth.username);
        if (matched) setCurrentBranch(matched);
      }
    }
  });

  // Also auto-match when branchAuth loads after allBranches
  useEffect(() => {
    if (branchAuth && allBranches.length > 0 && !currentBranch) {
      const matched = allBranches.find(b => b.dashboard_username === branchAuth.username);
      if (matched) setCurrentBranch(matched);
    }
  }, [branchAuth, allBranches]);

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['branchOrders', currentBranch?.id],
    queryFn: () =>
      currentBranch
        ? base44.entities.Order.filter({ branch_id: currentBranch.id }, '-created_date', 200)
        : base44.entities.Order.list('-created_date', 200),
    refetchInterval: 10000,
    enabled: !!branchAuth,
  });

  const playOrderSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 800;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  };

  const playReviewSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 600;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  };

  useEffect(() => {
    const unsubOrders = base44.entities.Order.subscribe((event) => {
      const forBranch = !currentBranch || event.data?.branch_id === currentBranch.id;
      if (event.type === 'create' && forBranch) {
        playOrderSound();
        toast.success('🔔 طلب جديد!', { description: `طلب #${event.data.order_number}` });
        setNotifications(prev => [{
          id: Date.now(), message: `طلب جديد #${event.data.order_number} من ${event.data.customer_name || 'عميل'}`,
          status: 'new', time: new Date().toISOString(),
        }, ...prev].slice(0, 50));
        queryClient.invalidateQueries({ queryKey: ['branchOrders'] });
      } else if (event.type === 'update' && forBranch) {
        playOrderSound();
        if (event.data.status === 'cancelled') toast.error('❌ تم إلغاء طلب', { description: `طلب #${event.data.order_number}` });
        setNotifications(prev => [{
          id: Date.now(), message: `طلب #${event.data.order_number} – تحديث الحالة`,
          status: event.data.status, time: new Date().toISOString(),
        }, ...prev].slice(0, 50));
        queryClient.invalidateQueries({ queryKey: ['branchOrders'] });
      }
    });

    const unsubReviews = base44.entities.Review.subscribe((event) => {
      if (event.type === 'create' && (!currentBranch || event.data?.branch_id === currentBranch.id)) {
        playReviewSound();
        toast.info('⭐ تقييم جديد!', { description: `${event.data.customer_name}: ${'⭐'.repeat(event.data.rating)}` });
        setNotifications(prev => [{
          id: Date.now(), message: `تقييم جديد من ${event.data.customer_name || 'عميل'} - ${event.data.rating} نجوم`,
          status: 'review', time: new Date().toISOString(),
        }, ...prev].slice(0, 50));
      }
    });

    return () => { unsubOrders(); unsubReviews(); };
  }, [queryClient, currentBranch]);

  const sendPushNotification = async (orderId, orderNumber, status, customerPhone) => {
    if (!['confirmed', 'preparing', 'ready', 'delivered'].includes(status)) return;
    try {
      const result = await base44.functions.invoke('sendOrderNotification', { orderId, orderNumber, status, customerPhone });
      if (result.data.success || result.data.notified) {
        toast.success('✅ تم إرسال إشعار للعميل');
      } else {
        toast.warning('⚠️ لم يتم العثور على جهاز العميل');
      }
    } catch {
      toast.error('⚠️ فشل إرسال الإشعار');
    }
  };

  const toggleBranchOpenMutation = useMutation({
    mutationFn: (isOpen) => base44.entities.Branch.update(currentBranch.id, { is_open: isOpen }),
    onSuccess: (_, isOpen) => {
      setCurrentBranch(prev => ({ ...prev, is_open: isOpen }));
      queryClient.invalidateQueries({ queryKey: ['allBranches'] });
      toast.success(isOpen ? '✅ تم فتح الفرع' : '🔴 تم إغلاق الفرع');
    },
    onError: () => toast.error('فشل تحديث حالة الفرع'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, order }) => {
      await sendPushNotification(id, order.order_number, status, order.customer_phone);
      return base44.entities.Order.update(id, { status });
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['branchOrders', currentBranch?.id] });
      const previous = queryClient.getQueryData(['branchOrders', currentBranch?.id]);
      queryClient.setQueryData(['branchOrders', currentBranch?.id], (old = []) =>
        old.map(o => o.id === id ? { ...o, status } : o)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['branchOrders', currentBranch?.id], ctx.previous);
      toast.error('فشل تحديث الحالة');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branchOrders'] });
      toast.success('تم تحديث الحالة');
    },
  });

  const statusFiltered = statusFilter === 'all'
    ? orders.filter(o => o.status !== 'cancelled')
    : orders.filter(o => o.status === statusFilter);

  const filteredOrders = statusFiltered.filter(o => {
    const q = search.trim().toLowerCase();
    if (q && !((o.order_number || '').toLowerCase().includes(q) || (o.customer_name || '').toLowerCase().includes(q) || (o.customer_phone || '').includes(q))) return false;
    if (dateFrom && new Date(o.created_date) < new Date(dateFrom)) return false;
    if (dateTo) { const end = new Date(dateTo); end.setHours(23,59,59); if (new Date(o.created_date) > end) return false; }
    return true;
  });

  const handleExport = () => {
    if (filteredOrders.length === 0) { toast.error('لا توجد بيانات للتصدير'); return; }
    const headers = ['رقم الطلب', 'الفرع', 'العميل', 'الجوال', 'الحالة', 'الطلبات', 'الإجمالي (ر.س)', 'التاريخ'];
    const csvRows = [headers.join(','), ...filteredOrders.map(o => {
      const itemsSummary = (o.items || []).map(item =>
        `${item.name_ar} x${item.quantity}${item.additions?.length ? ' [' + item.additions.join(' + ') + ']' : ''}`
      ).join(' | ');
      const phone = o.customer_phone ? String(o.customer_phone) : '';
      const dateStr = o.created_date ? format(new Date(o.created_date), 'yyyy-MM-dd HH:mm') : '';
      return [
        `"${o.order_number || ''}"`,
        `"${o.branch_name || ''}"`,
        `"${o.customer_name || ''}"`,
        `"${phone}"`,
        `"${STATUS_CONFIG[o.status]?.label || o.status}"`,
        `"${itemsSummary}"`,
        `"${Number(o.total || 0).toFixed(2)}"`,
        `"${dateStr}"`,
      ].join(',');
    })];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `طلبات_${currentBranch ? currentBranch.name_ar : 'جميع_الفروع'}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`تم تصدير ${filteredOrders.length} طلب`);
  };

  const handlePrintOrder = (order) => {
    const itemsHtml = (order.items || []).map(item => `
      <tr>
        <td style="padding:6px 8px; border-bottom:1px solid #eee; text-align:right;">${item.name_ar}</td>
        <td style="padding:6px 8px; border-bottom:1px solid #eee; text-align:center;">×${item.quantity}</td>
        <td style="padding:6px 8px; border-bottom:1px solid #eee; text-align:left;">${(item.price * item.quantity).toFixed(2)} ر.س</td>
      </tr>
      ${item.additions?.length ? `<tr><td colspan="3" style="padding:2px 8px 8px; text-align:right; color:#888; font-size:12px;">الإضافات: ${item.additions.join('، ')}</td></tr>` : ''}
    `).join('');

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>فاتورة #${order.order_number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Tajawal', 'Arial', sans-serif; font-size: 14px; color: #111; padding: 20px; max-width: 380px; margin: auto; }
          .header { text-align: center; border-bottom: 2px dashed #333; padding-bottom: 12px; margin-bottom: 12px; }
          .header h1 { font-size: 20px; font-weight: 900; }
          .header p { font-size: 12px; color: #555; margin-top: 2px; }
          .section { margin-bottom: 10px; }
          .label { font-size: 11px; color: #888; margin-bottom: 2px; }
          .value { font-size: 14px; font-weight: 700; }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th { background: #f5f5f5; padding: 6px 8px; text-align: right; font-size: 12px; }
          .total-row { background: #111; color: #fff; }
          .total-row td { padding: 10px 8px; font-size: 16px; font-weight: 900; }
          .notes { background: #fffbeb; border: 1px dashed #f59e0b; padding: 8px 10px; border-radius: 6px; margin: 10px 0; font-size: 13px; }
          .footer { text-align: center; margin-top: 14px; border-top: 2px dashed #333; padding-top: 10px; font-size: 12px; color: #777; }
          @media print { body { padding: 5px; } }
        </style>
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap" rel="stylesheet">
      </head>
      <body>
        <div class="header">
          <h1>كبدة و جبن</h1>
          <p>${order.branch_name || ''}</p>
          <p style="font-size:13px; font-weight:700; margin-top:6px;">فاتورة رقم #${order.order_number}</p>
          <p style="font-size:11px; margin-top:3px;">${order.created_date ? format(new Date(order.created_date), 'yyyy/MM/dd – HH:mm') : ''}</p>
        </div>

        <div class="section">
          <div class="label">اسم العميل</div>
          <div class="value">${order.customer_name || '—'}</div>
        </div>
        <div class="section">
          <div class="label">رقم الجوال</div>
          <div class="value" dir="ltr" style="text-align:right;">${order.customer_phone || '—'}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>الصنف</th>
              <th style="text-align:center;">الكمية</th>
              <th style="text-align:left;">السعر</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="2" style="text-align:right;">الإجمالي</td>
              <td style="text-align:left;">${order.total?.toFixed(2)} ر.س</td>
            </tr>
          </tfoot>
        </table>

        ${order.notes ? `<div class="notes"><strong>ملاحظات:</strong> ${order.notes}</div>` : ''}

        <div class="footer">
          <p>شكراً لزيارتكم 🙏</p>
          <p style="margin-top:4px;">طريقة الدفع: ${order.payment_method === 'cash' ? 'كاش' : order.payment_method === 'card' ? 'بطاقة' : order.payment_method || '—'}</p>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 500);
  };

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayRevenue = orders
    .filter(o =>
      o.status !== 'cancelled' &&
      o.created_date &&
      format(new Date(o.created_date), 'yyyy-MM-dd') === todayStr
    )
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const stats = {
    new:       orders.filter(o => o.status === 'new').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready:     orders.filter(o => o.status === 'ready').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <div className="min-h-screen bg-[#0F1117]" style={{ direction: 'rtl', fontFamily: "'Tajawal', sans-serif" }}>

      {/* ─── Header ─── */}
      <header className="bg-[#16181E]/90 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <img src={LOGO_URL} alt="logo" className="w-9 h-9 object-contain rounded-xl" />
            <div className="hidden sm:block leading-tight">
              <p className="font-extrabold text-white text-sm">لوحة تحكم الفرع</p>
              <p className="text-xs text-gray-500">{currentBranch ? currentBranch.name_ar : 'جميع الفروع'}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Notification */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(v => !v)}
                className="relative w-9 h-9 rounded-xl border border-white/10 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <BellRing className="w-4 h-4 text-gray-300" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-black">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <NotificationPanel notifications={notifications} onClose={() => setShowNotifications(false)} onClear={() => { setNotifications([]); setShowNotifications(false); }} />
                )}
              </AnimatePresence>
            </div>

            {/* Branch Open/Close Toggle */}
            {currentBranch && (
              <button
                onClick={() => toggleBranchOpenMutation.mutate(!currentBranch.is_open)}
                disabled={toggleBranchOpenMutation.isPending}
                className={`h-9 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all ${
                  currentBranch.is_open
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                    : 'bg-red-500/15 border-red-500/30 text-red-400 hover:bg-red-500/25'
                }`}
              >
                {currentBranch.is_open
                  ? <><Power className="w-3.5 h-3.5" /><span className="hidden md:block">الفرع مفتوح</span></>
                  : <><PowerOff className="w-3.5 h-3.5" /><span className="hidden md:block">الفرع مغلق</span></>
                }
              </button>
            )}

            <Link to={createPageUrl('Reviews')}>
              <button className="h-9 px-3 rounded-xl border border-white/10 bg-white/10 hover:bg-amber-500/20 hover:border-amber-500/30 flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-amber-400 transition-colors">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:block">التقييمات</span>
              </button>
            </Link>

            <button
              onClick={() => { refetch(); toast.success('تم التحديث'); }}
              className="w-9 h-9 rounded-xl border border-white/10 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors group"
            >
              <RefreshCw className="w-4 h-4 text-gray-300 group-hover:rotate-180 transition-transform duration-500" />
            </button>

            <button
              onClick={() => { sessionStorage.removeItem('branchAuth'); navigate('/BranchLogin'); }}
              className="w-9 h-9 rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-6">

        {/* ─── Closed Banner ─── */}
        {currentBranch && currentBranch.is_open === false && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-3.5"
          >
            <PowerOff className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-400 font-bold text-sm">الفرع مغلق حالياً</p>
              <p className="text-red-400/60 text-xs mt-0.5">العملاء لن يتمكنوا من رؤية هذا الفرع كمتاح للطلب</p>
            </div>
            <button
              onClick={() => toggleBranchOpenMutation.mutate(true)}
              className="px-4 py-1.5 bg-red-500 hover:bg-red-400 text-white text-xs font-bold rounded-xl transition-colors"
            >
              فتح الفرع
            </button>
          </motion.div>
        )}

        {/* ─── Stats ─── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="إيراد اليوم"  value={`${todayRevenue.toFixed(0)} ر.س`} icon={Banknote}    gradient="bg-gradient-to-br from-yellow-400 to-amber-500"   delay={0.0} />
          <StatCard label="طلبات جديدة"  value={stats.new}       icon={Bell}         gradient="bg-gradient-to-br from-blue-500 to-blue-600"    delay={0.05} />
          <StatCard label="قيد التحضير"  value={stats.preparing}  icon={ChefHat}      gradient="bg-gradient-to-br from-amber-400 to-orange-500"  delay={0.1} />
          <StatCard label="جاهزة"        value={stats.ready}      icon={Package}      gradient="bg-gradient-to-br from-emerald-400 to-green-500"  delay={0.15} />
          <StatCard label="تم الاستلام"  value={stats.delivered}  icon={CheckCircle2} gradient="bg-gradient-to-br from-teal-500 to-cyan-600"      delay={0.2} />
          <StatCard label="ملغاة"        value={stats.cancelled}  icon={XCircle}      gradient="bg-gradient-to-br from-rose-400 to-red-500"       delay={0.25} />
        </div>

        {/* ─── Filters ─── */}
        <div className="bg-[#1C1F28] rounded-2xl border border-white/10 shadow-sm p-4 space-y-3">
          {/* Search + Date + Export row */}
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="بحث بالاسم أو رقم الطلب أو الجوال..."
                className="w-full h-10 pr-9 pl-4 rounded-xl border border-white/10 bg-white/5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition"
              />
            </div>
            {/* Date range */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="h-10 px-3 rounded-xl border border-white/10 bg-white/5 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition"
              />
              <span className="text-gray-600 text-xs">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="h-10 px-3 rounded-xl border border-white/10 bg-white/5 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition"
              />
            </div>
            {/* Export */}
            <button
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-white font-bold text-sm flex items-center gap-2 shadow-sm shadow-amber-200 transition-colors flex-shrink-0"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:block">تصدير CSV</span>
            </button>
          </div>

          {/* Status Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            {statusFilters.map(f => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  statusFilter === f.value
                    ? 'bg-amber-400 text-gray-900 border-amber-400 shadow-sm'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/30 hover:text-gray-200'
                }`}
              >
                {f.label}
                {f.value !== 'all' && (
                  <span className={`mr-1.5 ${statusFilter === f.value ? 'text-gray-700' : 'text-gray-600'}`}>
                    {orders.filter(o => f.value === 'all' ? true : o.status === f.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ─── Orders count ─── */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 font-medium">
            <span className="text-white font-black">{filteredOrders.length}</span> طلب
          </p>
        </div>

        {/* ─── Order Cards ─── */}
        <div className="space-y-3">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="bg-[#1C1F28] rounded-2xl h-44 animate-pulse border border-white/10" />
            ))
          ) : filteredOrders.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1C1F28] rounded-2xl border border-white/10 py-20 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center">
                <Package className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-600 font-medium">لا توجد طلبات</p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {filteredOrders.map((order, i) => {
                const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;
                const isNew = order.status === 'new';
                const isCancelled = order.status === 'cancelled';

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: i * 0.02, duration: 0.3 }}
                    className={`bg-[#1C1F28] rounded-2xl border shadow-sm hover:shadow-md transition-all overflow-hidden ${
                      isNew ? 'border-blue-500/40' : isCancelled ? 'border-red-500/30' : 'border-white/8'
                    }`}
                  >
                    {/* Colored top strip */}
                    <div className={`h-1 w-full ${cfg.color}`} />

                    <div className="p-4 md:p-5 space-y-4">

                      {/* ── Section 1: Order Header ── */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <StatusBadge status={order.status} />
                          <span className="text-sm font-black text-white font-mono">#{order.order_number}</span>
                          {order.branch_name && (
                            <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-lg border border-white/10 flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5" />{order.branch_name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                            <Clock className="w-3 h-3 text-gray-600" />
                            {order.created_date ? format(new Date(order.created_date), 'yyyy/MM/dd – HH:mm') : ''}
                          </span>
                          <button
                            onClick={() => handlePrintOrder(order)}
                            title="طباعة الفاتورة"
                            className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/25 text-amber-400 transition-colors text-xs font-bold"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            طباعة الفاتورة
                          </button>
                        </div>
                      </div>

                      {/* ── Section 2: Customer Info ── */}
                      <div className="bg-white/5 rounded-xl p-3.5 border border-white/8">
                        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2.5">👤 بيانات العميل</p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                              <span className="text-base font-black text-white">{(order.customer_name || '?')[0]}</span>
                            </div>
                            <div>
                              <p className="font-extrabold text-white text-sm leading-tight">{order.customer_name}</p>
                              <p className="text-xs text-gray-400 font-mono mt-0.5" dir="ltr">{order.customer_phone}</p>
                            </div>
                          </div>
                          {order.payment_method && (
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                              order.payment_method === 'cash'
                                ? 'bg-green-500/15 text-green-400 border-green-500/20'
                                : 'bg-blue-500/15 text-blue-400 border-blue-500/20'
                            }`}>
                              {order.payment_method === 'cash' ? '💵 كاش' : order.payment_method === 'mada' ? '💳 مدى' : '🍎 Apple Pay'}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* ── Section 3: Order Items ── */}
                      <div className="bg-white/5 rounded-xl border border-white/8 overflow-hidden">
                        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-3.5 pt-3 pb-2">🛒 تفاصيل الطلب</p>
                        <div className="divide-y divide-white/5">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="px-3.5 py-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-amber-400 tabular-nums flex-shrink-0">
                                  {(item.price * item.quantity).toFixed(2)} ر.س
                                </span>
                                <div className="text-right flex-1 min-w-0">
                                  <span className="text-sm font-semibold text-gray-100">{item.name_ar}</span>
                                  <span className="text-xs text-gray-500 mr-1.5">× {item.quantity}</span>
                                </div>
                              </div>
                              {item.additions?.length > 0 && (
                                <div className="flex flex-wrap gap-1 justify-end mt-1.5">
                                  {item.additions.map((add, ai) => (
                                    <span key={ai} className="text-[10px] bg-white/10 text-gray-400 px-2 py-0.5 rounded-md border border-white/5">+ {add}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between items-center px-3.5 py-3 bg-white/5 border-t border-white/8">
                          <span className="text-xl font-black text-amber-500 tabular-nums">{order.total?.toFixed(2)} ر.س</span>
                          <span className="text-xs font-bold text-gray-500">الإجمالي شامل الضريبة</span>
                        </div>
                      </div>

                      {/* ── Section 4: Notes ── */}
                      <div className={`rounded-xl px-3.5 py-3 border ${
                        order.notes
                          ? 'bg-amber-500/10 border-amber-500/25'
                          : 'bg-white/3 border-white/8'
                      }`}>
                        <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5 text-gray-600">📝 ملاحظات العميل</p>
                        {order.notes ? (
                          <p className="text-sm text-amber-300 leading-relaxed">{order.notes}</p>
                        ) : (
                          <p className="text-xs text-gray-600 italic">لا توجد ملاحظات</p>
                        )}
                      </div>

                      {/* ── Section 5: Status Tracker ── */}
                      <div className="border-t border-white/8 pt-4 space-y-3">
                        {isCancelled ? (
                          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
                            <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                            <p className="text-sm text-red-400 font-bold">تم الإلغاء من قِبل العميل</p>
                          </div>
                        ) : (
                          <>
                            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-3">تحديث حالة الطلب</p>
                            <OrderStatusStepper
                              currentStatus={order.status}
                              onStatusChange={(value) => updateStatusMutation.mutate({ id: order.id, status: value, order })}
                            />
                          </>
                        )}
                        {/* Print Button */}
                        <button
                          onClick={() => handlePrintOrder(order)}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold text-sm transition-colors"
                        >
                          <Printer className="w-4 h-4" />
                          طباعة الفاتورة
                        </button>
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  );
}