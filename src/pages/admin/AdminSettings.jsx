import React, { useState } from 'react';
import { Settings, Save, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const ADMIN_KEY = 'adminSettings';

const defaultSettings = {
  storeName: 'كبدة وجبن',
  contactPhone: '',
  vatRate: '15',
  currency: 'SAR',
  orderPrefix: 'KJ',
  enableNotifications: true,
  enableReviews: true,
  maintenanceMode: false,
  adminPassword: '',
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem(ADMIN_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  const [showPass, setShowPass] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(settings));
    setSaved(true);
    toast.success('تم حفظ الإعدادات');
    setTimeout(() => setSaved(false), 2000);
  };

  const DS = { bg: '#0f0f0f', surface: '#1a1a1a', elevated: '#222222', border: '#2a2a2a', text: '#ffffff', textSec: '#a1a1aa', textMuted: '#6b7280', accent: '#F5EB32' };
  const inp = { background: DS.elevated, border: `1px solid ${DS.border}`, color: DS.text, borderRadius: 12, padding: '10px 12px', fontSize: 13, width: '100%', outline: 'none' };

  const Field = ({ label, children }) => (
    <div>
      <label className="text-xs font-bold mb-1.5 block" style={{ color: DS.textMuted }}>{label}</label>
      {children}
    </div>
  );

  return (
    <div className="p-6" style={{ direction: 'rtl', background: DS.bg, minHeight: '100vh' }}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-extrabold flex items-center gap-2" style={{ color: DS.text }}>
          <Settings className="w-5 h-5" style={{ color: DS.accent }} /> الإعدادات العامة
        </h1>
        <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: DS.accent, color: '#111' }}>
          <Save className="w-4 h-4" /> {saved ? 'تم الحفظ ✓' : 'حفظ التغييرات'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Store Info */}
        <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <h2 className="font-bold mb-4 text-sm pb-3" style={{ color: DS.textSec, borderBottom: `1px solid ${DS.border}` }}>معلومات المتجر</h2>
          <div className="space-y-4">
            <Field label="اسم المتجر"><input style={inp} value={settings.storeName} onChange={e => setSettings(s => ({ ...s, storeName: e.target.value }))} /></Field>
            <Field label="رقم التواصل"><input style={inp} placeholder="+966XXXXXXXXX" value={settings.contactPhone} onChange={e => setSettings(s => ({ ...s, contactPhone: e.target.value }))} /></Field>
            <Field label="نسبة الضريبة (%)"><input style={inp} type="number" value={settings.vatRate} onChange={e => setSettings(s => ({ ...s, vatRate: e.target.value }))} /></Field>
            <Field label="بادئة رقم الطلب"><input style={inp} value={settings.orderPrefix} onChange={e => setSettings(s => ({ ...s, orderPrefix: e.target.value }))} /></Field>
          </div>
        </div>

        {/* App Settings */}
        <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <h2 className="font-bold mb-4 text-sm pb-3" style={{ color: DS.textSec, borderBottom: `1px solid ${DS.border}` }}>إعدادات التطبيق</h2>
          <div className="space-y-4">
            {[
              { key: 'enableNotifications', label: 'تفعيل الإشعارات', desc: 'إرسال إشعارات تلقائية للعملاء' },
              { key: 'enableReviews', label: 'تفعيل التقييمات', desc: 'السماح للعملاء بتقييم الطلبات' },
              { key: 'maintenanceMode', label: 'وضع الصيانة', desc: 'إيقاف الطلبات مؤقتاً' },
            ].map(item => (
              <div key={item.key} className="flex items-center justify-between p-3 rounded-xl" style={{ border: `1px solid ${DS.border}` }}>
                <div>
                  <p className="text-sm font-bold" style={{ color: DS.text }}>{item.label}</p>
                  <p className="text-xs" style={{ color: DS.textMuted }}>{item.desc}</p>
                </div>
                <button
                  onClick={() => setSettings(s => ({ ...s, [item.key]: !s[item.key] }))}
                  className="w-11 h-6 rounded-full transition-all relative flex-shrink-0"
                  style={{ background: settings[item.key] ? DS.accent : DS.elevated }}
                >
                  <span className="absolute top-0.5 w-5 h-5 rounded-full shadow transition-all" style={{ background: '#fff', right: settings[item.key] ? 2 : 'auto', left: settings[item.key] ? 'auto' : 2 }} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="rounded-2xl p-5" style={{ background: DS.surface, border: `1px solid ${DS.border}` }}>
          <h2 className="font-bold mb-4 text-sm pb-3" style={{ color: DS.textSec, borderBottom: `1px solid ${DS.border}` }}>الأمان</h2>
          <Field label="كلمة مرور الأدمن الجديدة">
            <div className="relative">
              <input style={{ ...inp, paddingLeft: 40 }} type={showPass ? 'text' : 'password'} placeholder="اتركها فارغة لعدم التغيير"
                value={settings.adminPassword} onChange={e => setSettings(s => ({ ...s, adminPassword: e.target.value }))} />
              <button onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: DS.textMuted }}>
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>
          <p className="text-xs mt-2" style={{ color: DS.textMuted }}>ملاحظة: تغيير كلمة المرور يتطلب تحديث ملف AdminLogin.jsx</p>
        </div>

        {/* Info */}
        <div className="rounded-2xl p-5" style={{ background: 'rgba(245,235,50,0.05)', border: '1px solid rgba(245,235,50,0.15)' }}>
          <h2 className="font-bold mb-3 text-sm" style={{ color: DS.accent }}>معلومات النظام</h2>
          <div className="space-y-2 text-xs" style={{ color: DS.textSec }}>
            {[['الإصدار','1.0.0'],['العملة','SAR - ريال سعودي'],['المنطقة الزمنية','Asia/Riyadh'],['الضريبة',`${settings.vatRate}%`]].map(([k,v]) => (
              <div key={k} className="flex justify-between"><span style={{ color: DS.textMuted }}>{k}</span><span className="font-bold" style={{ color: DS.text }}>{v}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}