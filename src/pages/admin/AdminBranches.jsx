import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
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

const EMPTY = { name_ar: '', name_en: '', phone: '', address_ar: '', working_hours: '', is_active: true };

export default function AdminBranches() {
  const [showForm, setShowForm] = useState(false);
  const [editBranch, setEditBranch] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const queryClient = useQueryClient();

  const { data: branches = [], isLoading } = useQuery({
    queryKey: ['adminBranches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editBranch
      ? base44.entities.Branch.update(editBranch.id, data)
      : base44.entities.Branch.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBranches'] });
      setShowForm(false);
      setEditBranch(null);
      setForm(EMPTY);
      toast.success(editBranch ? 'تم التعديل' : 'تمت الإضافة');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Branch.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBranches'] });
      toast.success('تم الحذف');
    },
  });

  const toggleActive = (branch) => {
    base44.entities.Branch.update(branch.id, { is_active: !branch.is_active }).then(() => {
      queryClient.invalidateQueries({ queryKey: ['adminBranches'] });
      toast.success(branch.is_active ? 'تم تعطيل الفرع' : 'تم تفعيل الفرع');
    });
  };

  const openEdit = (branch) => {
    setEditBranch(branch);
    setForm({ ...EMPTY, ...branch });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  return (
    <div className="p-4 md:p-6" style={{ background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold" style={{ color: DS.text }}>إدارة الفروع</h2>
        <button
          onClick={() => { setEditBranch(null); setForm(EMPTY); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors duration-200"
          style={{ background: DS.accent, color: '#111' }}
        >
          <Plus className="w-4 h-4" /> إضافة فرع
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-3xl p-6 w-full max-w-md shadow-2xl" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
            <h3 className="font-extrabold text-lg mb-4" style={{ color: DS.text }}>{editBranch ? 'تعديل الفرع' : 'إضافة فرع جديد'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[
                { label: 'اسم الفرع بالعربي *', key: 'name_ar', required: true },
                { label: 'رقم التواصل *', key: 'phone', required: true, dir: 'ltr' },
                { label: 'العنوان', key: 'address_ar' },
                { label: 'أوقات العمل', key: 'working_hours', placeholder: 'مثال: 6 صباحاً - 2 صباحاً' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs block mb-1" style={{ color: DS.textMuted }}>{f.label}</label>
                  <input
                    required={f.required}
                    value={form[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    dir={f.dir}
                    placeholder={f.placeholder}
                    style={inputStyle}
                  />
                </div>
              ))}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm" style={{ color: DS.textSec }}>الفرع نشط</span>
              </label>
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
                  onClick={() => { setShowForm(false); setEditBranch(null); }}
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

      {/* Branches list */}
      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="rounded-2xl h-24 animate-pulse" style={{ background: DS.surface }} />)}</div>
      ) : (
        <div className="space-y-3">
          {branches.map(branch => (
            <div
              key={branch.id}
              className="rounded-2xl p-4 transition-colors duration-200"
              style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                opacity: branch.is_active ? 1 : 0.6,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(branch)}
                    className="p-1.5 rounded-lg transition-colors duration-200"
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,235,50,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Pencil className="w-4 h-4" style={{ color: DS.accent }} />
                  </button>
                  <button
                    onClick={() => { if (confirm('حذف هذا الفرع؟')) deleteMutation.mutate(branch.id); }}
                    className="p-1.5 rounded-lg transition-colors duration-200"
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Trash2 className="w-4 h-4" style={{ color: '#ef4444' }} />
                  </button>
                </div>
                <div className="flex-1 text-right">
                  <div className="flex items-center gap-2 justify-end mb-1">
                    <h3 className="font-bold" style={{ color: DS.text }}>{branch.name_ar}</h3>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={branch.is_active
                        ? { background: 'rgba(34,197,94,0.15)', color: '#22c55e' }
                        : { background: DS.elevated, color: DS.textMuted }
                      }
                    >
                      {branch.is_active ? 'نشط' : 'معطل'}
                    </span>
                  </div>
                  {branch.phone && <p className="text-sm" style={{ color: DS.textSec }} dir="ltr">{branch.phone}</p>}
                  {branch.address_ar && <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>{branch.address_ar}</p>}
                  {branch.working_hours && <p className="text-xs mt-0.5" style={{ color: DS.textMuted }}>⏰ {branch.working_hours}</p>}
                </div>
              </div>
              <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${DS.border}` }}>
                <button
                  onClick={() => toggleActive(branch)}
                  className="flex items-center gap-2 text-xs font-medium transition-colors duration-200"
                  style={{ color: branch.is_active ? '#ef4444' : '#22c55e' }}
                >
                  {branch.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                  {branch.is_active ? 'تعطيل الفرع' : 'تفعيل الفرع'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}