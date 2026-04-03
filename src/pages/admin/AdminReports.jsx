import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { TrendingUp, ShoppingBag, DollarSign, Star, BarChart2, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell } from 'recharts';
import { format } from 'date-fns';

const DS = {
  bg: '#0f0f0f',
  surface: '#1a1a1a',
  elevated: '#222222',
  border: '#2a2a2a',
  text: '#ffffff',
  textSec: '#a1a1aa',
  textMuted: '#6b7280',
  accent: '#F5EB32',
};

const COLORS = ['#F5EB32', '#f97316', '#34d399', '#60a5fa', '#a78bfa', '#f87171'];

const darkTooltipStyle = {
  contentStyle: { background: DS.elevated, border: `1px solid ${DS.border}`, borderRadius: 10, color: DS.text },
  labelStyle: { color: DS.textSec },
  itemStyle: { color: DS.text },
};

export default function AdminReports() {
  const [period, setPeriod] = useState('month');

  const { data: orders = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['branches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  const now = new Date();
  const filtered = orders.filter(o => {
    const d = new Date(o.created_date);
    if (period === 'today') return d.toDateString() === now.toDateString();
    if (period === 'week') return (now - d) < 7 * 86400000;
    if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  });

  const totalRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);
  const totalOrders = filtered.length;
  const avgOrder = totalOrders ? (totalRevenue / totalOrders).toFixed(1) : 0;
  const cancelledCount = filtered.filter(o => o.status === 'cancelled').length;

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('ar-SA', { weekday: 'short' });
    const dayOrders = orders.filter(o => new Date(o.created_date).toDateString() === d.toDateString());
    return { day: label, revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0), orders: dayOrders.length };
  });

  const branchData = branches.map(b => {
    const bOrders = filtered.filter(o => o.branch_id === b.id);
    return { name: b.name_ar, orders: bOrders.length, revenue: bOrders.reduce((s, o) => s + (o.total || 0), 0) };
  }).filter(b => b.orders > 0);

  const statusMap = { new: 'جديد', confirmed: 'مؤكد', preparing: 'يُحضَّر', ready: 'جاهز', delivered: 'تم التوصيل', cancelled: 'ملغي' };
  const statusData = Object.entries(statusMap).map(([key, label]) => ({
    name: label,
    value: filtered.filter(o => o.status === key).length,
  })).filter(s => s.value > 0);

  const itemMap = {};
  filtered.forEach(o => {
    (o.items || []).forEach(item => {
      if (!itemMap[item.name_ar]) itemMap[item.name_ar] = { name: item.name_ar, qty: 0, revenue: 0 };
      itemMap[item.name_ar].qty += item.quantity || 1;
      itemMap[item.name_ar].revenue += (item.price || 0) * (item.quantity || 1);
    });
  });
  const topItems = Object.values(itemMap).sort((a, b) => b.qty - a.qty).slice(0, 8);

  const handleExportReport = () => {
    const periodLabel = { today: 'اليوم', week: 'الأسبوع', month: 'الشهر', all: 'الكل' }[period];
    const q = (v) => `"${String(v || '').replace(/"/g, '""')}"`;

    // Section 1: Orders detail
    const ordersHeaders = ['رقم الطلب', 'الفرع', 'العميل', 'الجوال', 'الحالة', 'طريقة الدفع', 'الطلبات', 'الإجمالي (ر.س)', 'التاريخ'];
    const ordersRows = filtered.map(o => {
      const itemsSummary = (o.items || []).map(i => `${i.name_ar} x${i.quantity}`).join(' | ');
      const phone = String(o.customer_phone || '');
      const dateStr = o.created_date ? format(new Date(o.created_date), 'yyyy-MM-dd HH:mm') : '';
      return [
        q(o.order_number), q(o.branch_name), q(o.customer_name), q(phone),
        q({ new: 'جديد', confirmed: 'مؤكد', preparing: 'يُحضَّر', ready: 'جاهز', delivered: 'تم الاستلام', cancelled: 'ملغي' }[o.status] || o.status),
        q(o.payment_method === 'cash' ? 'كاش' : o.payment_method === 'card' ? 'بطاقة' : o.payment_method),
        q(itemsSummary), q(Number(o.total || 0).toFixed(2)), q(dateStr),
      ].join(',');
    });

    // Section 2: Branch summary
    const branchHeaders = ['الفرع', 'عدد الطلبات', 'الإيرادات (ر.س)'];
    const branchRows = branchData.map(b => [q(b.name), q(b.orders), q(b.revenue.toFixed(2))].join(','));

    // Section 3: Top items
    const itemHeaders = ['المنتج', 'الكمية المباعة', 'الإيرادات (ر.س)'];
    const itemRows = topItems.map(i => [q(i.name), q(i.qty), q(i.revenue.toFixed(2))].join(','));

    const content = [
      `${q('تقرير المبيعات - الفترة: ' + periodLabel)}`,
      '',
      `${q('تفاصيل الطلبات - ' + filtered.length + ' طلب')}`,
      ordersHeaders.map(q).join(','),
      ...ordersRows,
      '',
      `${q('ملخص الفروع')}`,
      branchHeaders.map(q).join(','),
      ...branchRows,
      '',
      `${q('أداء المنتجات')}`,
      itemHeaders.map(q).join(','),
      ...itemRows,
      '',
      `${q('الإحصائيات العامة')}`,
      `${q('إجمالي الإيرادات')},${q(totalRevenue.toFixed(2) + ' ر.س')}`,
      `${q('عدد الطلبات')},${q(totalOrders)}`,
      `${q('متوسط قيمة الطلب')},${q(avgOrder + ' ر.س')}`,
      `${q('الطلبات الملغاة')},${q(cancelledCount)}`,
    ].join('\n');

    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `تقرير_المبيعات_${periodLabel}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    { label: 'إجمالي الإيرادات', value: `${totalRevenue.toFixed(0)} ر.س`, icon: DollarSign, iconBg: '#0d2e1a', iconColor: '#22c55e' },
    { label: 'عدد الطلبات', value: totalOrders, icon: ShoppingBag, iconBg: '#3a2200', iconColor: '#f97316' },
    { label: 'متوسط الطلب', value: `${avgOrder} ر.س`, icon: BarChart2, iconBg: '#1d3a5e', iconColor: '#60a5fa' },
    { label: 'الطلبات الملغاة', value: cancelledCount, icon: Star, iconBg: '#3a1212', iconColor: '#ef4444' },
  ];

  return (
    <div className="p-6 space-y-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <TrendingUp className="w-5 h-5" style={{ color: DS.accent }} /> التقارير والإحصائيات
        </h1>
        <div className="flex gap-2 flex-wrap">
          {[['today', 'اليوم'], ['week', 'الأسبوع'], ['month', 'الشهر'], ['all', 'الكل']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setPeriod(val)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
              style={period === val
                ? { background: DS.accent, color: '#111' }
                : { background: DS.surface, color: DS.textSec, border: `1px solid ${DS.border}` }
              }
            >
              {label}
            </button>
          ))}
          <button
            onClick={handleExportReport}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-200"
            style={{ background: '#1a2e1a', color: '#4ade80', border: '1px solid #166534' }}
          >
            <Download className="w-4 h-4" />
            تصدير التقرير
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="rounded-2xl p-4" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: kpi.iconBg }}>
              <kpi.icon className="w-5 h-5" style={{ color: kpi.iconColor }} />
            </div>
            <p className="text-2xl font-extrabold" style={{ color: DS.text }}>{kpi.value}</p>
            <p className="text-xs mt-1" style={{ color: DS.textMuted }}>{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Daily chart */}
      <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <h2 className="font-bold mb-4 text-sm" style={{ color: DS.textSec }}>الإيرادات اليومية (آخر 7 أيام)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last7}>
            <CartesianGrid strokeDasharray="3 3" stroke={DS.border} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: DS.textMuted }} axisLine={{ stroke: DS.border }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: DS.textMuted }} axisLine={false} tickLine={false} />
            <Tooltip {...darkTooltipStyle} formatter={(v) => `${v} ر.س`} />
            <Bar dataKey="revenue" fill={DS.accent} radius={[6, 6, 0, 0]} name="الإيرادات" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status pie */}
        <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <h2 className="font-bold mb-4 text-sm" style={{ color: DS.textSec }}>توزيع حالات الطلبات</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPie>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...darkTooltipStyle} />
              </RechartsPie>
            </ResponsiveContainer>
          ) : <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد بيانات</p>}
        </div>

        {/* Branch breakdown */}
        <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <h2 className="font-bold mb-4 text-sm" style={{ color: DS.textSec }}>أداء الفروع</h2>
          {branchData.length > 0 ? (
            <div className="space-y-3">
              {branchData.map((b, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium" style={{ color: DS.textSec }}>{b.orders} طلب · {b.revenue.toFixed(0)} ر.س</span>
                    <span style={{ color: DS.text }}>{b.name}</span>
                  </div>
                  <div className="w-full rounded-full h-2" style={{ background: DS.elevated }}>
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min((b.orders / Math.max(...branchData.map(x => x.orders))) * 100, 100)}%`,
                        background: DS.accent,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد بيانات</p>}
        </div>
      </div>

      {/* Top items */}
      <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <h2 className="font-bold mb-4 text-sm" style={{ color: DS.textSec }}>المنتجات الأكثر طلباً</h2>
        {topItems.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topItems} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={DS.border} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: DS.textMuted }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11, fill: DS.textSec }} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Bar dataKey="qty" fill="#f97316" radius={[0, 6, 6, 0]} name="الكمية" />
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد بيانات</p>}
      </div>
    </div>
  );
}