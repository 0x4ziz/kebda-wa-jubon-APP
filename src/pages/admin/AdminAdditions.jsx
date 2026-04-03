import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X as XIcon } from 'lucide-react';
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

const inputStyle = {
  background: DS.elevated,
  border: `1px solid ${DS.border}`,
  color: DS.text,
  borderRadius: 12,
  padding: '10px 12px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
};

const SECTIONS = [
  { value: 'without', label: 'بدون (إزالة مكونات)' },
  { value: 'cheese', label: 'نوع الجبن' },
  { value: 'additions', label: 'إضافات' },
  { value: 'bread', label: 'نوع الخبز' },
  { value: 'cold_drinks', label: 'مشروبات باردة' },
];

const EMPTY = { section: 'additions', label: '', label_en: '', price: 0, price_plates: 0, sort_order: 0, is_active: true };

export default function AdminAdditions() {
  const [activeSection, setActiveSection] = useState('additions');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['globalAdditions'],
    queryFn: () => base44.entities.GlobalAdditions.list('sort_order', 300),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editItem
      ? base44.entities.GlobalAdditions.update(editItem.id, data)
      : base44.entities.GlobalAdditions.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['globalAdditions'] });
      setShowForm(false);
      setEditItem(null);
      setForm(EMPTY);
      toast.success(editItem ? 'تم التعديل' : 'تمت الإضافة');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.GlobalAdditions.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['globalAdditions'] });
      toast.success('تم الحذف');
    },
  });

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ ...EMPTY, ...item });
    setShowForm(true);
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ ...EMPTY, section: activeSection });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({ ...form, price: Number(form.price) || 0, price_plates: Number(form.price_plates) || 0, sort_order: Number(form.sort_order) || 0 });
  };

  const sectionItems = items.filter(i => i.section === activeSection);

  return (
    <div className="p-4 md:p-6" style={{ background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold" style={{ color: DS.text }}>إدارة الإضافات العامة</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold"
          style={{ background: DS.accent, color: '#111' }}
        >
          <Plus className="w-4 h-4" /> إضافة جديدة
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {SECTIONS.map(s => (
          <button
            key={s.value}
            onClick={() => setActiveSection(s.value)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all"
            style={activeSection === s.value
              ? { background: DS.accent, color: '#111' }
              : { background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }
            }
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Description */}
      <div className="rounded-xl px-4 py-3 mb-4 text-xs" style={{ background: DS.surface, border: `1px solid ${DS.border}`, color: DS.textMuted }}>
        {activeSection === 'without' && 'هذه الخيارات تظهر تحت قسم "الإضافات بدون" عند طلب أي منتج غذائي (ساندوتش، صاروخ صاج، أطباق).'}
        {activeSection === 'cheese' && 'هذه الخيارات تظهر تحت قسم "نوع الجبن". الجبن المدفوع سعره 1 ر.س للساندوتشات والصاروخ، و2 ر.س للأطباق.'}
        {activeSection === 'additions' && 'هذه الإضافات تظهر عند طلب أي منتج غذائي (شطة، طحينة، ليمون...).'}
        {activeSection === 'bread' && 'أنواع الخبز تظهر فقط عند طلب الساندوتشات.'}
        {activeSection === 'cold_drinks' && 'نكهات المشروب الغازي تظهر عند طلب "مشروب غازي".'}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-3xl p-6 w-full max-w-sm shadow-2xl" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-lg" style={{ color: DS.text }}>{editItem ? 'تعديل' : 'إضافة جديدة'}</h3>
              <button onClick={() => setShowForm(false)}>
                <XIcon className="w-5 h-5" style={{ color: DS.textMuted }} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>القسم</label>
                <select value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {SECTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>الاسم بالعربي *</label>
                <input required value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>الاسم بالإنجليزي</label>
                <input value={form.label_en} onChange={e => setForm(f => ({ ...f, label_en: e.target.value }))} dir="ltr" style={inputStyle} />
              </div>
              {['additions', 'cheese'].includes(form.section) && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>السعر (ساندوتش/صاج)</label>
                    <input type="number" step="0.5" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} style={inputStyle} />
                  </div>
                  <div>
                    <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>السعر (أطباق)</label>
                    <input type="number" step="0.5" min="0" value={form.price_plates} onChange={e => setForm(f => ({ ...f, price_plates: e.target.value }))} style={inputStyle} />
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>الترتيب</label>
                <input type="number" min="0" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: e.target.value }))} style={inputStyle} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                <span className="text-sm" style={{ color: DS.textSec }}>مفعّل</span>
              </label>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saveMutation.isPending} className="flex-1 font-bold rounded-xl py-2.5 text-sm disabled:opacity-60" style={{ background: DS.accent, color: '#111' }}>
                  {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 font-bold rounded-xl py-2.5 text-sm" style={{ background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }}>
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="rounded-2xl h-14 animate-pulse" style={{ background: DS.surface }} />)}</div>
      ) : sectionItems.length === 0 ? (
        <div className="text-center py-12" style={{ color: DS.textMuted }}>لا توجد خيارات في هذا القسم</div>
      ) : (
        <div className="space-y-2">
          {sectionItems.map(item => (
            <div
              key={item.id}
              className="rounded-2xl px-4 py-3 flex items-center justify-between"
              style={{ background: DS.surface, border: `1px solid ${DS.border}`, opacity: item.is_active ? 1 : 0.5 }}
            >
              <div>
                <p className="font-bold text-sm" style={{ color: DS.text }}>{item.label}</p>
                {item.label_en && <p className="text-xs" style={{ color: DS.textMuted }}>{item.label_en}</p>}
                {(item.price > 0 || item.price_plates > 0) && (
                  <p className="text-xs mt-0.5" style={{ color: DS.accent }}>
                    {item.price > 0 && `+${item.price} ر.س (ساندوتش/صاج)`}
                    {item.price > 0 && item.price_plates > 0 && ' • '}
                    {item.price_plates > 0 && `+${item.price_plates} ر.س (أطباق)`}
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg" onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,235,50,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <Pencil className="w-4 h-4" style={{ color: DS.accent }} />
                </button>
                <button onClick={() => { if (confirm('حذف هذا الخيار؟')) deleteMutation.mutate(item.id); }} className="p-1.5 rounded-lg" onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <Trash2 className="w-4 h-4" style={{ color: '#ef4444' }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}