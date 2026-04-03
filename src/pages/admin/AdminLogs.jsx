import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Activity, ShoppingBag, Package, GitBranch, Filter } from 'lucide-react';

export default function AdminLogs() {
  const [typeFilter, setTypeFilter] = useState('all');

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-logs'],
    queryFn: () => base44.entities.Order.list('-created_date', 200),
  });

  const { data: items = [] } = useQuery({
    queryKey: ['menu-items-logs'],
    queryFn: () => base44.entities.MenuItem.list('-created_date', 100),
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['branches-logs'],
    queryFn: () => base44.entities.Branch.list(),
  });

  // Build activity log from real data
  const logs = [
    ...orders.map(o => ({
      id: `order-${o.id}`,
      type: 'order',
      icon: ShoppingBag,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      title: `طلب جديد #${o.order_number || o.id?.slice(-4)}`,
      detail: `${o.customer_name || 'عميل'} — ${o.total} ر.س — ${o.branch_name || ''}`,
      date: o.created_date,
      status: o.status,
    })),
    ...items.map(i => ({
      id: `item-${i.id}`,
      type: 'product',
      icon: Package,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      title: `منتج: ${i.name_ar}`,
      detail: `${i.price} ر.س — ${i.is_available ? 'متاح' : 'غير متاح'}`,
      date: i.created_date,
    })),
    ...branches.map(b => ({
      id: `branch-${b.id}`,
      type: 'branch',
      icon: GitBranch,
      color: 'text-green-500',
      bg: 'bg-green-50',
      title: `فرع: ${b.name_ar}`,
      detail: b.address_ar || '',
      date: b.created_date,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filtered = typeFilter === 'all' ? logs : logs.filter(l => l.type === typeFilter);

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };

  const statusStyles = {
    new:       { background: 'rgba(96,165,250,0.15)',  color: '#60a5fa' },
    confirmed: { background: 'rgba(139,92,246,0.15)', color: '#a78bfa' },
    preparing: { background: 'rgba(251,191,36,0.15)', color: '#fbbf24' },
    ready:     { background: 'rgba(52,211,153,0.15)', color: '#34d399' },
    delivered: { background: 'rgba(34,197,94,0.15)',  color: '#22c55e' },
    cancelled: { background: 'rgba(239,68,68,0.15)',  color: '#ef4444' },
  };
  const statusLabels = { new: 'جديد', confirmed: 'مؤكد', preparing: 'يُحضَّر', ready: 'جاهز', delivered: 'تم', cancelled: 'ملغي' };

  const logIconStyles = {
    order:   { bg: '#3a2200', color: '#f97316' },
    product: { bg: '#1d3a5e', color: '#60a5fa' },
    branch:  { bg: '#0d2e1a', color: '#22c55e' },
  };

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Activity className="w-5 h-5" style={{ color: DS.accent }} /> سجل النشاط
        </h1>
        <div className="flex gap-2">
          {[['all', 'الكل'], ['order', 'الطلبات'], ['product', 'المنتجات'], ['branch', 'الفروع']].map(([val, label]) => (
            <button key={val} onClick={() => setTypeFilter(val)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={typeFilter === val ? { background: DS.accent, color: '#111' } : { background: DS.surface, color: DS.textSec, border: `1px solid ${DS.border}` }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        {filtered.length === 0 ? (
          <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد أنشطة</p>
        ) : filtered.map(log => {
          const iconStyle = logIconStyles[log.type] || { bg: DS.elevated, color: DS.textSec };
          return (
            <div key={log.id} className="flex items-start gap-3 px-4 py-3 transition-colors duration-150"
              style={{ borderBottom: `1px solid ${DS.border}` }}
              onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: iconStyle.bg }}>
                <log.icon className="w-4 h-4" style={{ color: iconStyle.color }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold" style={{ color: DS.text }}>{log.title}</p>
                {log.detail && <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>{log.detail}</p>}
              </div>
              <div className="flex flex-col items-end gap-1">
                {log.status && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={statusStyles[log.status] || { background: DS.elevated, color: DS.textMuted }}>
                    {statusLabels[log.status] || log.status}
                  </span>
                )}
                <span className="text-xs" style={{ color: DS.textMuted }}>{new Date(log.date).toLocaleDateString('ar-SA')}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}