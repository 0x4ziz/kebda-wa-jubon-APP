import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tag, Plus, Pencil, Trash2, X, Check } from 'lucide-react';

export default function AdminOffers() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name_ar: '', name_en: '', category: 'sandwiches', price: '', is_available: true, is_featured: true, description: '', calories: '' });

  const { data: items = [] } = useQuery({
    queryKey: ['menu-items-featured'],
    queryFn: () => base44.entities.MenuItem.list(),
  });

  const featured = items.filter(i => i.is_featured);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) return base44.entities.MenuItem.update(editing.id, data);
      return base44.entities.MenuItem.create(data);
    },
    onSuccess: () => { qc.invalidateQueries(['menu-items-featured']); setShowModal(false); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MenuItem.delete(id),
    onSuccess: () => qc.invalidateQueries(['menu-items-featured']),
  });

  const toggleFeatured = (item) => {
    base44.entities.MenuItem.update(item.id, { is_featured: !item.is_featured }).then(() => qc.invalidateQueries(['menu-items-featured']));
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name_ar: '', name_en: '', category: 'sandwiches', price: '', is_available: true, is_featured: true, description: '', calories: '' });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name_ar: item.name_ar || '', name_en: item.name_en || '', category: item.category || 'sandwiches', price: item.price || '', is_available: item.is_available !== false, is_featured: item.is_featured !== false, description: item.description || '', calories: item.calories || '' });
    setShowModal(true);
  };

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };
  const inp = { background: DS.elevated, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '10px 12px', fontSize: 13, width: '100%', outline: 'none' };

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Tag className="w-5 h-5" style={{ color: DS.accent }} /> العروض والمميزات
        </h1>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: DS.accent, color: '#111' }}>
          <Plus className="w-4 h-4" /> إضافة عرض
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden mb-6" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <div className="px-4 py-3" style={{ borderBottom: `1px solid ${DS.border}`, background: 'rgba(245,235,50,0.05)' }}>
          <p className="text-sm font-bold" style={{ color: DS.accent }}>العناصر المميزة ({featured.length})</p>
          <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>تظهر هذه العناصر في قسم "العروض المميزة" على الصفحة الرئيسية</p>
        </div>
        {featured.length === 0 ? (
          <p className="text-center py-10 text-sm" style={{ color: DS.textMuted }}>لا توجد عروض مميزة حالياً</p>
        ) : featured.map(item => (
          <div key={item.id} className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: `1px solid ${DS.border}` }}>
            {item.image_url && <img src={item.image_url} className="w-10 h-10 rounded-lg object-cover" alt="" />}
            <div className="flex-1">
              <p className="font-bold text-sm" style={{ color: DS.text }}>{item.name_ar}</p>
              <p className="text-xs" style={{ color: DS.accent }}>{item.price} ر.س</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg transition-colors" onMouseEnter={e => e.currentTarget.style.background = DS.elevated} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><Pencil className="w-4 h-4" style={{ color: DS.textSec }} /></button>
              <button onClick={() => toggleFeatured(item)} className="p-1.5 rounded-lg transition-colors" onMouseEnter={e => e.currentTarget.style.background = DS.elevated} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><X className="w-4 h-4" style={{ color: '#ef4444' }} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <div className="px-4 py-3" style={{ borderBottom: `1px solid ${DS.border}` }}>
          <p className="text-sm font-bold" style={{ color: DS.textSec }}>كل العناصر ({items.length})</p>
        </div>
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-3 px-4 py-3 transition-colors" style={{ borderBottom: `1px solid ${DS.border}` }}
            onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {item.image_url && <img src={item.image_url} className="w-10 h-10 rounded-lg object-cover" alt="" />}
            <div className="flex-1">
              <p className="font-bold text-sm" style={{ color: DS.text }}>{item.name_ar}</p>
              <p className="text-xs" style={{ color: DS.textMuted }}>{item.price} ر.س</p>
            </div>
            <button
              onClick={() => toggleFeatured(item)}
              className="px-3 py-1 rounded-full text-xs font-bold transition-all"
              style={item.is_featured
                ? { background: 'rgba(245,235,50,0.15)', color: DS.accent }
                : { background: DS.elevated, color: DS.textMuted, border: `1px solid ${DS.border}` }
              }
            >
              {item.is_featured ? '★ مميز' : 'تمييز'}
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-2xl p-5 w-full max-w-md shadow-xl" style={{ background: DS.surface, border: `1px solid ${DS.border}`, direction: 'rtl' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold" style={{ color: DS.text }}>{editing ? 'تعديل عنصر' : 'إضافة عنصر'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" style={{ color: DS.textMuted }} /></button>
            </div>
            <div className="space-y-3">
              <input style={inp} placeholder="الاسم بالعربي *" value={form.name_ar} onChange={e => setForm(f => ({ ...f, name_ar: e.target.value }))} />
              <input style={inp} placeholder="السعر *" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} />
              <input style={inp} placeholder="الوصف" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer" style={{ color: DS.textSec }}>
                <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} />
                مميز على الصفحة الرئيسية
              </label>
            </div>
            <button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending || !form.name_ar || !form.price}
              className="w-full mt-4 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
              style={{ background: DS.accent, color: '#111' }}>
              {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}