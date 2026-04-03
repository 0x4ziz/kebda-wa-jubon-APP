import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, Trash2, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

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

const STATUS_LABELS = {
  new:       { label: 'جديد',    style: { background: 'rgba(96,165,250,0.15)', color: '#60a5fa' } },
  confirmed: { label: 'مؤكد',   style: { background: 'rgba(139,92,246,0.15)', color: '#a78bfa' } },
  preparing: { label: 'يُحضَّر', style: { background: 'rgba(251,191,36,0.15)', color: '#fbbf24' } },
  ready:     { label: 'جاهز',   style: { background: 'rgba(52,211,153,0.15)', color: '#34d399' } },
  delivered: { label: 'مكتمل', style: { background: 'rgba(34,197,94,0.15)',  color: '#22c55e' } },
  cancelled: { label: 'ملغي',   style: { background: 'rgba(239,68,68,0.15)', color: '#ef4444' } },
};

const inputStyle = {
  background: DS.surface,
  border: `1px solid ${DS.border}`,
  color: DS.text,
  borderRadius: 12,
  padding: '10px 14px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
};

const selectStyle = {
  background: DS.surface,
  border: `1px solid ${DS.border}`,
  color: DS.text,
  borderRadius: 12,
  padding: '8px 12px',
  fontSize: 13,
  outline: 'none',
};

export default function AdminOrders() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => base44.entities.Order.list('-created_date', 500),
    refetchInterval: 15000,
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['adminBranches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Order.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      toast.success('تم حذف الطلب');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Order.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      toast.success('تم تحديث الحالة');
    },
  });

  const filtered = orders.filter(o => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (branchFilter !== 'all' && o.branch_id !== branchFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !(o.order_number || '').toLowerCase().includes(q) &&
        !(o.customer_name || '').toLowerCase().includes(q) &&
        !(o.customer_phone || '').includes(q)
      ) return false;
    }
    return true;
  });

  return (
    <div className="p-4 md:p-6" style={{ background: DS.bg, minHeight: '100vh' }}>
      <h2 className="text-xl font-extrabold mb-5" style={{ color: DS.text }}>إدارة الطلبات</h2>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-4 space-y-3" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: DS.textMuted }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب أو الاسم أو الجوال..."
            style={{ ...inputStyle, paddingRight: 36 }}
          />
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
            <option value="all">كل الحالات</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>

          <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} style={selectStyle}>
            <option value="all">كل الفروع</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name_ar}</option>)}
          </select>

          <span className="text-xs flex items-center gap-1 mr-auto" style={{ color: DS.textMuted }}>
            <Filter className="w-3 h-3" /> {filtered.length} طلب
          </span>
        </div>
      </div>

      {/* Orders */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="rounded-2xl h-20 animate-pulse" style={{ background: DS.surface }} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => {
            const isExpanded = expandedId === order.id;
            const statusInfo = STATUS_LABELS[order.status];
            return (
              <div
                key={order.id}
                className="rounded-2xl overflow-hidden transition-all duration-200"
                style={{ background: DS.surface, border: `1px solid ${order.status === 'new' ? 'rgba(96,165,250,0.3)' : DS.border}` }}
              >
                {/* Summary row */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full px-4 py-3.5 flex items-center gap-3 text-right transition-colors duration-200"
                  style={{ background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span className="text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0" style={statusInfo?.style || { background: DS.elevated, color: DS.textSec }}>
                    {statusInfo?.label || order.status}
                  </span>
                  <div className="flex-1 min-w-0 text-right">
                    <p className="font-bold text-sm truncate" style={{ color: DS.text }}>{order.customer_name} • #{order.order_number}</p>
                    <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>{order.branch_name} • {order.created_date ? format(new Date(order.created_date), 'yyyy/MM/dd HH:mm') : ''}</p>
                  </div>
                  <span className="font-extrabold text-sm flex-shrink-0" style={{ color: DS.accent }}>{order.total?.toFixed(2)} ر.س</span>
                  {isExpanded ? <ChevronUp className="w-4 h-4 flex-shrink-0" style={{ color: DS.textMuted }} /> : <ChevronDown className="w-4 h-4 flex-shrink-0" style={{ color: DS.textMuted }} />}
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-4 py-4 space-y-4" style={{ borderTop: `1px solid ${DS.border}` }}>
                    <div>
                      <p className="text-xs font-medium mb-2" style={{ color: DS.textMuted }}>الأصناف</p>
                      <div className="space-y-1.5">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span style={{ color: DS.textSec }}>{(item.price * item.quantity).toFixed(2)} ر.س</span>
                            <span style={{ color: DS.text }}>{item.name_ar} × {item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.notes && (
                      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: 'rgba(245,235,50,0.08)', border: '1px solid rgba(245,235,50,0.2)', color: '#F5EB32' }}>
                        ملاحظات: {order.notes}
                      </div>
                    )}

                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={order.status}
                        onChange={e => updateStatusMutation.mutate({ id: order.id, status: e.target.value })}
                        style={selectStyle}
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </select>

                      <button
                        onClick={() => { if (confirm('هل أنت متأكد من حذف هذا الطلب؟')) deleteMutation.mutate(order.id); }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-200"
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                      >
                        <Trash2 className="w-4 h-4" />
                        حذف
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="text-center py-16 rounded-2xl" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
              <p className="font-medium" style={{ color: DS.textMuted }}>لا توجد طلبات</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}