import React, { useState } from 'react';
import { Megaphone, Plus, Trash2, X, Image } from 'lucide-react';
import { toast } from 'sonner';

const STORAGE_KEY = 'adminAds';

export default function AdminAds() {
  const [ads, setAds] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', image_url: '', link: '', is_active: true });

  const save = (updated) => {
    setAds(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleAdd = () => {
    if (!form.title) return;
    save([...ads, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }]);
    toast.success('تم إضافة الإعلان');
    setShowModal(false);
    setForm({ title: '', description: '', image_url: '', link: '', is_active: true });
  };

  const handleDelete = (id) => {
    save(ads.filter(a => a.id !== id));
    toast.success('تم حذف الإعلان');
  };

  const toggleActive = (id) => {
    save(ads.map(a => a.id === id ? { ...a, is_active: !a.is_active } : a));
  };

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };
  const inp = { background: DS.elevated, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '10px 12px', fontSize: 13, width: '100%', outline: 'none' };

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Megaphone className="w-5 h-5" style={{ color: DS.accent }} /> الإعلانات
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: DS.accent, color: '#111' }}>
          <Plus className="w-4 h-4" /> إعلان جديد
        </button>
      </div>

      {ads.length === 0 ? (
        <div className="rounded-2xl p-10 text-center" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <Megaphone className="w-10 h-10 mx-auto mb-3" style={{ color: DS.border }} />
          <p className="text-sm" style={{ color: DS.textMuted }}>لا توجد إعلانات حالياً</p>
          <button onClick={() => setShowModal(true)} className="mt-3 text-sm font-bold" style={{ color: DS.accent }}>+ أضف إعلاناً</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ads.map(ad => (
            <div key={ad.id} className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}`, opacity: ad.is_active ? 1 : 0.6 }}>
              {ad.image_url && <img src={ad.image_url} alt={ad.title} className="w-full h-32 object-cover" />}
              {!ad.image_url && (
                <div className="w-full h-20 flex items-center justify-center" style={{ background: DS.elevated }}>
                  <Image className="w-8 h-8" style={{ color: DS.border }} />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold" style={{ color: DS.text }}>{ad.title}</p>
                    {ad.description && <p className="text-xs mt-1" style={{ color: DS.textMuted }}>{ad.description}</p>}
                    {ad.link && <p className="text-xs mt-1" style={{ color: '#60a5fa' }}>{ad.link}</p>}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => toggleActive(ad.id)} className="px-2 py-1 rounded-lg text-xs font-bold"
                      style={ad.is_active ? { background: 'rgba(34,197,94,0.15)', color: '#22c55e' } : { background: DS.elevated, color: DS.textMuted }}>
                      {ad.is_active ? 'مفعّل' : 'موقوف'}
                    </button>
                    <button onClick={() => handleDelete(ad.id)} className="p-1 rounded-lg transition-colors"
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Trash2 className="w-4 h-4" style={{ color: '#ef4444' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-2xl p-5 w-full max-w-md" style={{ background: DS.surface, border: `1px solid ${DS.border}`, direction: 'rtl' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold" style={{ color: DS.text }}>إعلان جديد</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" style={{ color: DS.textMuted }} /></button>
            </div>
            <div className="space-y-3">
              <input style={inp} placeholder="العنوان *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              <textarea style={{ ...inp, height: 80, resize: 'none' }} placeholder="الوصف" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              <input style={inp} placeholder="رابط الصورة (URL)" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
              <input style={inp} placeholder="الرابط (اختياري)" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} />
            </div>
            <button onClick={handleAdd} disabled={!form.title} className="w-full mt-4 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
              style={{ background: DS.accent, color: '#111' }}>
              إضافة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}