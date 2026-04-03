import React, { useState } from 'react';
import { ShieldCheck, Plus, Trash2, Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'sonner';

const STORAGE_KEY = 'adminAccounts';

const defaultAdmins = [
  { id: '1', username: 'kebda-app', role: 'super_admin', createdAt: '2024-01-01', lastLogin: new Date().toISOString() },
];

export default function AdminAdmins() {
  const [admins, setAdmins] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultAdmins;
  });
  const [showModal, setShowModal] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', role: 'admin' });

  const save = (updated) => {
    setAdmins(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleAdd = () => {
    if (!form.username || !form.password) return;
    const newAdmin = { id: Date.now().toString(), username: form.username, role: form.role, createdAt: new Date().toISOString(), lastLogin: null };
    save([...admins, newAdmin]);
    toast.success('تم إضافة المسؤول');
    setShowModal(false);
    setForm({ username: '', password: '', role: 'admin' });
  };

  const handleDelete = (id) => {
    if (id === '1') { toast.error('لا يمكن حذف المسؤول الرئيسي'); return; }
    save(admins.filter(a => a.id !== id));
    toast.success('تم حذف المسؤول');
  };

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };
  const inp = { background: DS.elevated, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '10px 12px', fontSize: 13, width: '100%', outline: 'none' };

  const roleLabels = { super_admin: 'مسؤول رئيسي', admin: 'مسؤول', branch_manager: 'مدير فرع' };
  const roleStyles = {
    super_admin:    { background: 'rgba(139,92,246,0.15)', color: '#a78bfa' },
    admin:          { background: 'rgba(96,165,250,0.15)',  color: '#60a5fa' },
    branch_manager: { background: 'rgba(34,197,94,0.15)',   color: '#22c55e' },
  };

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <ShieldCheck className="w-5 h-5" style={{ color: DS.accent }} /> المسؤولون
        </h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: DS.accent, color: '#111' }}>
          <Plus className="w-4 h-4" /> إضافة مسؤول
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
        {admins.map(admin => (
          <div key={admin.id} className="flex items-center gap-4 px-4 py-4 transition-colors duration-150"
            style={{ borderBottom: `1px solid ${DS.border}` }}
            onMouseEnter={e => e.currentTarget.style.background = DS.elevated}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm flex-shrink-0" style={{ background: 'rgba(245,235,50,0.15)', color: DS.accent }}>
              {admin.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-bold" style={{ color: DS.text }}>{admin.username}</p>
              <p className="text-xs" style={{ color: DS.textMuted }}>أُنشئ: {new Date(admin.createdAt).toLocaleDateString('ar-SA')}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold" style={roleStyles[admin.role] || { background: DS.elevated, color: DS.textSec }}>{roleLabels[admin.role]}</span>
            {admin.id !== '1' && (
              <button onClick={() => handleDelete(admin.id)} className="p-2 rounded-lg transition-colors duration-150"
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Trash2 className="w-4 h-4" style={{ color: '#ef4444' }} />
              </button>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="rounded-2xl p-5 w-full max-w-sm" style={{ background: DS.surface, border: `1px solid ${DS.border}`, direction: 'rtl' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold" style={{ color: DS.text }}>إضافة مسؤول جديد</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" style={{ color: DS.textMuted }} /></button>
            </div>
            <div className="space-y-3">
              <input style={inp} placeholder="اسم المستخدم *" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
              <div className="relative">
                <input style={{ ...inp, paddingLeft: 40 }} type={showPass ? 'text' : 'password'} placeholder="كلمة المرور *" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                <button onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: DS.textMuted }}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <select style={inp} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="admin">مسؤول</option>
                <option value="branch_manager">مدير فرع</option>
                <option value="super_admin">مسؤول رئيسي</option>
              </select>
            </div>
            <button onClick={handleAdd} disabled={!form.username || !form.password}
              className="w-full mt-4 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
              style={{ background: DS.accent, color: '#111' }}>
              إضافة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}