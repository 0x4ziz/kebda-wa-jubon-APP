import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ShoppingBag, TrendingUp, XCircle, CheckCircle2, Users, GitBranch, Clock, Star } from 'lucide-react';
import { format, startOfDay, startOfWeek, startOfMonth } from 'date-fns';

const STATUS_LABEL = {
  new: 'جديد',
  confirmed: 'مؤكد',
  preparing: 'يُحضَّر',
  ready: 'جاهز',
  delivered: 'مكتمل',
  cancelled: 'ملغي',
};

const STATUS_STYLE = {
  new:       { background: '#1d3a5e', color: '#60a5fa' },
  confirmed: { background: '#1a3a2a', color: '#34d399' },
  preparing: { background: '#3a2a00', color: '#fbbf24' },
  ready:     { background: '#0f2a1f', color: '#10b981' },
  delivered: { background: '#0d2e1a', color: '#4ade80' },
  cancelled: { background: '#3a1212', color: '#f87171' },
};

export default function AdminOverview() {
  const { data: orders = [] } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
    refetchInterval: 30000,
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['adminBranches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  const now = new Date();
  const todayStart = startOfDay(now);
  const monthStart = startOfMonth(now);

  const todayOrders = orders.filter(o => new Date(o.created_date) >= todayStart);
  const monthOrders = orders.filter(o => new Date(o.created_date) >= monthStart);

  const todayRevenue = todayOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
  const monthRevenue = monthOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
  const cancelledCount = orders.filter(o => o.status === 'cancelled').length;
  const completedCount = orders.filter(o => o.status === 'delivered').length;
  const pendingCount = orders.filter(o => ['new', 'confirmed', 'preparing'].includes(o.status)).length;
  const activeBranches = branches.filter(b => b.is_active !== false).length;

  const branchSales = {};
  orders.filter(o => o.status !== 'cancelled').forEach(o => {
    if (o.branch_name) branchSales[o.branch_name] = (branchSales[o.branch_name] || 0) + (o.total || 0);
  });
  const topBranch = Object.entries(branchSales).sort((a, b) => b[1] - a[1])[0];

  const productCount = {};
  orders.filter(o => o.status !== 'cancelled').forEach(o => {
    o.items?.forEach(item => {
      productCount[item.name_ar] = (productCount[item.name_ar] || 0) + item.quantity;
    });
  });
  const topProduct = Object.entries(productCount).sort((a, b) => b[1] - a[1])[0];

  const stats = [
    { label: 'طلبات اليوم',     value: todayOrders.length,             icon: ShoppingBag,  iconBg: '#1d3a5e',  iconColor: '#60a5fa' },
    { label: 'إيراد اليوم',     value: `${todayRevenue.toFixed(0)} ر.س`, icon: TrendingUp,   iconBg: '#0d2e1a',  iconColor: '#4ade80' },
    { label: 'إيراد الشهر',     value: `${monthRevenue.toFixed(0)} ر.س`, icon: TrendingUp,   iconBg: '#0f2a1f',  iconColor: '#34d399' },
    { label: 'الطلبات المعلقة', value: pendingCount,                    icon: Clock,        iconBg: '#3a2a00',  iconColor: '#fbbf24' },
    { label: 'مكتملة',          value: completedCount,                  icon: CheckCircle2, iconBg: '#0d2e1a',  iconColor: '#10b981' },
    { label: 'ملغاة',           value: cancelledCount,                  icon: XCircle,      iconBg: '#3a1212',  iconColor: '#f87171' },
    { label: 'الفروع النشطة',   value: activeBranches,                  icon: GitBranch,    iconBg: '#2a1a3a',  iconColor: '#a78bfa' },
    { label: 'إجمالي الطلبات',  value: orders.length,                   icon: Star,         iconBg: '#3a2200',  iconColor: '#fb923c' },
  ];

  const recentOrders = orders.slice(0, 10);

  return (
    <div className="p-4 md:p-6" style={{ background: '#0f0f0f', minHeight: '100vh' }}>
      <h2 className="text-xl font-extrabold text-white mb-6">نظرة عامة</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {stats.map((s, i) => (
          <div
            key={i}
            className="rounded-2xl p-4 transition-all duration-200 cursor-default"
            style={{
              background: '#1a1a1a',
              border: '1px solid #2a2a2a',
              boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'scale(1.02)';
              e.currentTarget.style.boxShadow = '0 4px 24px rgba(245,235,50,0.07)';
              e.currentTarget.style.borderColor = '#3a3a3a';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.3)';
              e.currentTarget.style.borderColor = '#2a2a2a';
            }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: s.iconBg }}>
              <s.icon className="w-5 h-5" style={{ color: s.iconColor }} />
            </div>
            <p className="text-2xl font-black text-white tabular-nums">{s.value}</p>
            <p className="text-xs mt-0.5" style={{ color: '#a1a1aa' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Highlight cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {topBranch && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <p className="text-xs mb-2" style={{ color: '#a1a1aa' }}>🏆 أكثر فرع مبيعاً</p>
            <p className="font-extrabold text-white text-lg">{topBranch[0]}</p>
            <p className="font-bold text-sm mt-1" style={{ color: '#F5EB32' }}>{topBranch[1].toFixed(0)} ر.س</p>
          </div>
        )}
        {topProduct && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <p className="text-xs mb-2" style={{ color: '#a1a1aa' }}>🔥 أكثر منتج مبيعاً</p>
            <p className="font-extrabold text-white text-lg">{topProduct[0]}</p>
            <p className="font-bold text-sm mt-1" style={{ color: '#F5EB32' }}>{topProduct[1]} طلب</p>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid #2a2a2a' }}>
          <h3 className="font-bold text-white">آخر الطلبات</h3>
        </div>
        <div>
          {recentOrders.map((order, idx) => (
            <div
              key={order.id}
              className="px-5 py-3.5 flex items-center justify-between gap-3 transition-colors duration-150"
              style={{
                borderBottom: idx < recentOrders.length - 1 ? '1px solid #1f1f1f' : 'none',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#222222'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div className="text-left flex-shrink-0">
                <p className="text-xs tabular-nums" style={{ color: '#a1a1aa' }}>
                  {order.created_date ? format(new Date(order.created_date), 'HH:mm') : ''}
                </p>
                <p className="font-black text-sm tabular-nums" style={{ color: '#F5EB32' }}>
                  {order.total?.toFixed(2)} ر.س
                </p>
              </div>
              <div className="flex-1 text-right min-w-0">
                <p className="font-semibold text-white text-sm truncate">{order.customer_name}</p>
                <p className="text-xs truncate" style={{ color: '#a1a1aa' }}>{order.branch_name} • #{order.order_number}</p>
              </div>
              <span
                className="text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0"
                style={STATUS_STYLE[order.status] || { background: '#2a2a2a', color: '#a1a1aa' }}
              >
                {STATUS_LABEL[order.status] || order.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}