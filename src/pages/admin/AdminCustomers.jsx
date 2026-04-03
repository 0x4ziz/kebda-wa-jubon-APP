import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, Search, Phone, ShoppingBag, DollarSign } from 'lucide-react';

export default function AdminCustomers() {
  const [search, setSearch] = useState('');

  const { data: orders = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
  });

  const customers = useMemo(() => {
    const map = {};
    orders.forEach(o => {
      const key = o.customer_phone || o.customer_name;
      if (!key) return;
      if (!map[key]) {
        map[key] = {
          name: o.customer_name,
          phone: o.customer_phone,
          email: o.customer_email,
          orders: 0,
          total: 0,
          lastOrder: o.created_date,
          branch: o.branch_name,
        };
      }
      map[key].orders++;
      map[key].total += o.total || 0;
      if (new Date(o.created_date) > new Date(map[key].lastOrder)) {
        map[key].lastOrder = o.created_date;
      }
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [orders]);

  const filtered = customers.filter(c =>
    (c.name || '').includes(search) || (c.phone || '').includes(search)
  );

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };

  const statCards = [
    { label: 'إجمالي العملاء', value: customers.length, icon: Users, iconBg: '#1d3a5e', iconColor: '#60a5fa' },
    { label: 'إجمالي الطلبات', value: orders.length, icon: ShoppingBag, iconBg: '#3a2200', iconColor: '#f97316' },
    { label: 'متوسط الإنفاق', value: `${customers.length ? (customers.reduce((s, c) => s + c.total, 0) / customers.length).toFixed(0) : 0} ر.س`, icon: DollarSign, iconBg: '#0d2e1a', iconColor: '#22c55e' },
  ];

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Users className="w-5 h-5" style={{ color: DS.accent }} /> العملاء
        </h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2" style={{ color: DS.textMuted }} />
          <input
            style={{ background: DS.surface, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '8px 36px 8px 12px', fontSize: 13, outline: 'none', width: 220 }}
            placeholder="بحث بالاسم أو الجوال..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {statCards.map((s, i) => (
          <div key={i} className="rounded-2xl p-4" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ background: s.iconBg }}>
              <s.icon className="w-4 h-4" style={{ color: s.iconColor }} />
            </div>
            <p className="text-xl font-extrabold" style={{ color: DS.text }}>{s.value}</p>
            <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: `1px solid ${DS.border}`, background: DS.elevated }}>
              {['العميل', 'الجوال', 'الطلبات', 'الإجمالي', 'آخر طلب'].map(h => (
                <th key={h} className="text-right px-4 py-3 font-bold text-xs" style={{ color: DS.textMuted }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد نتائج</td></tr>
            ) : filtered.map((c, i) => (
              <tr
                key={i}
                style={{ borderBottom: `1px solid ${DS.border}` }}
                onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background: 'rgba(245,235,50,0.15)', color: DS.accent }}>
                      {(c.name || '؟').charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold" style={{ color: DS.text }}>{c.name || '—'}</p>
                      {c.branch && <p className="text-xs" style={{ color: DS.textMuted }}>{c.branch}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs" style={{ color: DS.textSec }}>{c.phone || '—'}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-lg font-bold text-xs" style={{ background: 'rgba(249,115,22,0.15)', color: '#f97316' }}>{c.orders}</span>
                </td>
                <td className="px-4 py-3 font-bold" style={{ color: DS.accent }}>{c.total.toFixed(0)} ر.س</td>
                <td className="px-4 py-3 text-xs" style={{ color: DS.textMuted }}>{c.lastOrder ? new Date(c.lastOrder).toLocaleDateString('ar-SA') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}