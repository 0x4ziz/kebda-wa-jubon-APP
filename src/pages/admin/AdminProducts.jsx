import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Search, Eye, EyeOff, Upload, X as XIcon, Tag } from 'lucide-react';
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

const CATEGORIES = [
  { value: 'all', label: 'الكل' },
  { value: 'sandwiches', label: 'ساندوتشات' },
  { value: 'sarukh_saj', label: 'صاروخ صاج' },
  { value: 'plates', label: 'أطباق' },
  { value: 'hot_drinks', label: 'مشروبات ساخنة' },
  { value: 'cold_drinks', label: 'مشروبات باردة' },
  { value: 'fresh_juices', label: 'عصائر' },
  { value: 'additions', label: 'إضافات' },
  { value: 'bread', label: 'خبز' },
  { value: 'matbaq_maasub', label: 'مطبق ومعصوب' },
];

const EMPTY_ITEM = { name_ar: '', name_en: '', category: 'sandwiches', price: '', calories: '', description: '', is_available: true, is_featured: false, image_url: '', custom_additions: [] };

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [newAddition, setNewAddition] = useState('');
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(f => ({ ...f, image_url: file_url }));
    setUploadingImage(false);
    toast.success('تم رفع الصورة');
  };

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list('-created_date', 300),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editItem
      ? base44.entities.MenuItem.update(editItem.id, data)
      : base44.entities.MenuItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      setShowForm(false);
      setEditItem(null);
      setForm(EMPTY_ITEM);
      toast.success(editItem ? 'تم التعديل' : 'تمت الإضافة');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MenuItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      toast.success('تم الحذف');
    },
  });

  const toggleAvailable = (item) => {
    base44.entities.MenuItem.update(item.id, { is_available: !item.is_available }).then(() => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      toast.success(item.is_available ? 'تم الإخفاء' : 'تم الإظهار');
    });
  };

  const filtered = items.filter(i => {
    if (catFilter !== 'all' && i.category !== catFilter) return false;
    if (search && !i.name_ar?.includes(search) && !i.name_en?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openEdit = (item) => {
    setEditItem(item);
    const additions = Array.isArray(item.custom_additions) ? item.custom_additions : 
      (item.custom_additions ? [item.custom_additions] : []);
    setForm({ ...EMPTY_ITEM, ...item, custom_additions: additions });
    setNewAddition('');
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      calories: form.calories ? Number(form.calories) : undefined,
      custom_additions: Array.isArray(form.custom_additions) ? form.custom_additions : [],
    };
    saveMutation.mutate(payload);
  };

  return (
    <div className="p-4 md:p-6" style={{ background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold" style={{ color: DS.text }}>إدارة المنتجات</h2>
        <button
          onClick={() => { setEditItem(null); setForm(EMPTY_ITEM); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors duration-200"
          style={{ background: DS.accent, color: '#111' }}
        >
          <Plus className="w-4 h-4" /> إضافة منتج
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-4 space-y-3" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: DS.textMuted }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث عن منتج..."
            style={{ ...inputStyle, paddingRight: 36 }}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              onClick={() => setCatFilter(c.value)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
              style={catFilter === c.value
                ? { background: DS.accent, color: '#111' }
                : { background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }
              }
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 py-6 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-3xl p-6 w-full max-w-md shadow-2xl my-auto" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <h3 className="font-extrabold text-lg mb-4" style={{ color: DS.text }}>{editItem ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[
                { label: 'الاسم بالعربي *', key: 'name_ar', required: true },
                { label: 'الاسم بالإنجليزي', key: 'name_en', dir: 'ltr' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>{f.label}</label>
                  <input
                    required={f.required}
                    value={form[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    dir={f.dir}
                    style={inputStyle}
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'السعر *', key: 'price', type: 'number', required: true, step: '0.01' },
                  { label: 'السعرات', key: 'calories', type: 'number' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>{f.label}</label>
                    <input
                      required={f.required}
                      type={f.type}
                      step={f.step}
                      value={form[f.key]}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>التصنيف</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  {CATEGORIES.filter(c => c.value !== 'all').map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              {/* Custom Additions */}
              <div>
                <label className="text-xs block mb-1.5" style={{ color: DS.textMuted }}>الإضافات المتاحة</label>
                <div className="flex gap-2 mb-2">
                  <input
                    value={newAddition}
                    onChange={e => setNewAddition(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = newAddition.trim();
                        if (val && !(form.custom_additions || []).includes(val)) {
                          setForm(f => ({ ...f, custom_additions: [...(f.custom_additions || []), val] }));
                          setNewAddition('');
                        }
                      }
                    }}
                    placeholder="اكتب إضافة واضغط Enter أو +"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = newAddition.trim();
                      if (val && !form.custom_additions?.includes(val)) {
                        setForm(f => ({ ...f, custom_additions: [...(f.custom_additions || []), val] }));
                        setNewAddition('');
                      }
                    }}
                    className="flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0"
                    style={{ background: DS.accent, color: '#111' }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {(form.custom_additions || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(form.custom_additions || []).map((add, idx) => (
                      <span
                        key={idx}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium"
                        style={{ background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }}
                      >
                        <Tag className="w-3 h-3" />
                        {add}
                        <button
                          type="button"
                          onClick={() => setForm(f => ({ ...f, custom_additions: f.custom_additions.filter((_, i) => i !== idx) }))}
                          className="mr-0.5 opacity-60 hover:opacity-100"
                        >
                          <XIcon className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>صورة المنتج</label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                {form.image_url ? (
                  <div className="relative inline-block">
                    <img src={form.image_url} alt="" className="w-24 h-24 rounded-xl object-cover" onError={e => e.target.style.display = 'none'} />
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, image_url: '' }))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: '#ef4444' }}
                    >
                      <XIcon className="w-3 h-3 text-white" />
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="block mt-1.5 text-xs px-3 py-1 rounded-lg font-medium disabled:opacity-50"
                      style={{ background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }}
                    >
                      {uploadingImage ? 'جاري الرفع...' : 'تغيير الصورة'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="w-full flex flex-col items-center justify-center gap-2 rounded-xl py-6 transition-colors disabled:opacity-50"
                    style={{ background: DS.elevated, border: `2px dashed ${DS.border}`, color: DS.textMuted }}
                  >
                    <Upload className="w-6 h-6" />
                    <span className="text-sm font-medium">{uploadingImage ? 'جاري الرفع...' : 'اضغط لرفع صورة من الجهاز'}</span>
                  </button>
                )}
              </div>
              <div className="flex gap-4">
                {[
                  { key: 'is_available', label: 'متوفر' },
                  { key: 'is_featured', label: 'مميز' },
                ].map(f => (
                  <label key={f.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[f.key]}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.checked }))}
                      className="rounded"
                    />
                    <span className="text-sm" style={{ color: DS.textSec }}>{f.label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="flex-1 font-bold rounded-xl py-2.5 text-sm transition-colors duration-200 disabled:opacity-60"
                  style={{ background: DS.accent, color: '#111' }}
                >
                  {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditItem(null); }}
                  className="flex-1 font-bold rounded-xl py-2.5 text-sm transition-colors duration-200"
                  style={{ background: DS.elevated, color: DS.textSec, border: `1px solid ${DS.border}` }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products list */}
      {isLoading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="rounded-2xl h-16 animate-pulse" style={{ background: DS.surface }} />)}</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <div
              key={item.id}
              className="rounded-2xl px-4 py-3 flex items-center gap-3 transition-colors duration-200"
              style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                opacity: item.is_available ? 1 : 0.5,
              }}
              onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
              onMouseLeave={e => e.currentTarget.style.background = DS.surface}
            >
              {item.image_url && (
                <img src={item.image_url} alt={item.name_ar} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate" style={{ color: DS.text }}>{item.name_ar}</p>
                <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>
                  {CATEGORIES.find(c => c.value === item.category)?.label} • <span style={{ color: DS.accent }}>{item.price} ر.س</span>
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => toggleAvailable(item)}
                  className="p-1.5 rounded-lg transition-colors duration-200"
                  style={{ background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {item.is_available
                    ? <Eye className="w-4 h-4" style={{ color: '#22c55e' }} />
                    : <EyeOff className="w-4 h-4" style={{ color: DS.textMuted }} />}
                </button>
                <button
                  onClick={() => openEdit(item)}
                  className="p-1.5 rounded-lg transition-colors duration-200"
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,235,50,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Pencil className="w-4 h-4" style={{ color: DS.accent }} />
                </button>
                <button
                  onClick={() => { if (confirm('حذف هذا المنتج؟')) deleteMutation.mutate(item.id); }}
                  className="p-1.5 rounded-lg transition-colors duration-200"
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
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