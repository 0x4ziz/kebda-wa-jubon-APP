import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Bell, Send, CheckCircle2, Clock, Phone, X } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminNotifications() {
  const qc = useQueryClient();
  const [showCompose, setShowCompose] = useState(false);
  const [msg, setMsg] = useState('');
  const [targetPhone, setTargetPhone] = useState('');
  const [sending, setSending] = useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ['push-notifications'],
    queryFn: () => base44.entities.PushNotification.list('-created_date', 100),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders-recent'],
    queryFn: () => base44.entities.Order.list('-created_date', 50),
  });

  const uniquePhones = [...new Set(orders.map(o => o.customer_phone).filter(Boolean))];

  const handleSend = async () => {
    if (!msg.trim()) return;
    setSending(true);
    await base44.entities.PushNotification.create({
      order_number: 'manual',
      customer_phone: targetPhone || 'all',
      status: 'confirmed',
      message: msg,
      is_sent: false,
    });
    toast.success('تم إرسال الإشعار');
    setMsg('');
    setTargetPhone('');
    setShowCompose(false);
    qc.invalidateQueries(['push-notifications']);
    setSending(false);
  };

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };
  const inp = { background: DS.elevated, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '10px 12px', fontSize: 13, width: '100%', outline: 'none' };

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Bell className="w-5 h-5" style={{ color: DS.accent }} /> الإشعارات
        </h1>
        <button onClick={() => setShowCompose(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: DS.accent, color: '#111' }}>
          <Send className="w-4 h-4" /> إشعار جديد
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'إجمالي الإشعارات', value: notifications.length, color: DS.text },
          { label: 'تم الإرسال', value: notifications.filter(n => n.is_sent).length, color: '#22c55e' },
          { label: 'في الانتظار', value: notifications.filter(n => !n.is_sent).length, color: '#f97316' },
        ].map((s, i) => (
          <div key={i} className="rounded-2xl p-4" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <p className="text-2xl font-extrabold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <div className="px-4 py-3" style={{ borderBottom: `1px solid ${DS.border}` }}>
          <p className="font-bold text-sm" style={{ color: DS.textSec }}>سجل الإشعارات</p>
        </div>
        {notifications.length === 0 ? (
          <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد إشعارات</p>
        ) : notifications.map(n => (
          <div key={n.id} className="flex items-start gap-3 px-4 py-3" style={{ borderBottom: `1px solid ${DS.border}` }}>
            <div className="mt-0.5 w-2 h-2 rounded-full flex-shrink-0" style={{ background: n.is_sent ? '#22c55e' : '#f97316' }} />
            <div className="flex-1">
              <p className="text-sm font-medium" style={{ color: DS.text }}>{n.message}</p>
              <div className="flex items-center gap-3 mt-1">
                {n.customer_phone && n.customer_phone !== 'all' && (
                  <span className="text-xs flex items-center gap-1" style={{ color: DS.textMuted }}><Phone className="w-3 h-3" />{n.customer_phone}</span>
                )}
                {n.customer_phone === 'all' && <span className="text-xs" style={{ color: '#60a5fa' }}>لجميع العملاء</span>}
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs" style={{ color: DS.textMuted }}>
              {n.is_sent ? <CheckCircle2 className="w-3.5 h-3.5" style={{ color: '#22c55e' }} /> : <Clock className="w-3.5 h-3.5" />}
              {new Date(n.created_date).toLocaleDateString('ar-SA')}
            </div>
          </div>
        ))}
      </div>

      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-2xl p-5 w-full max-w-md" style={{ background: DS.surface, border: `1px solid ${DS.border}`, direction: 'rtl' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold" style={{ color: DS.text }}>إشعار جديد</h2>
              <button onClick={() => setShowCompose(false)}><X className="w-5 h-5" style={{ color: DS.textMuted }} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: DS.textMuted }}>الجوال (اتركه فارغاً للكل)</label>
                <select style={inp} value={targetPhone} onChange={e => setTargetPhone(e.target.value)}>
                  <option value="">الجميع</option>
                  {uniquePhones.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: DS.textMuted }}>الرسالة *</label>
                <textarea style={{ ...inp, height: 96, resize: 'none' }} placeholder="اكتب الرسالة هنا..." value={msg} onChange={e => setMsg(e.target.value)} />
              </div>
            </div>
            <button onClick={handleSend} disabled={sending || !msg.trim()}
              className="w-full mt-4 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ background: DS.accent, color: '#111' }}>
              <Send className="w-4 h-4" />
              {sending ? 'جاري الإرسال...' : 'إرسال'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}