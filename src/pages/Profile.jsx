import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User, Phone, LogOut, Package, ChevronLeft, MapPin, Languages, Headphones, Building2, ChevronDown, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useLanguage } from '@/lib/languageContext';
import { base44 } from '@/api/base44Client';

export default function Profile() {
  const [saving, setSaving] = useState(false);
  const { lang, switchLang } = useLanguage();
  const [branches, setBranches] = useState([]);
  const [showBranchList, setShowBranchList] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(() => {
    const saved = sessionStorage.getItem('selectedMenuBranch');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    base44.entities.Branch.list().then(list => setBranches(list.filter(b => b.is_active !== false)));
  }, []);

  const handleBranchChange = (branch) => {
    sessionStorage.setItem('selectedMenuBranch', JSON.stringify(branch));
    // Clear cart when changing branch
    localStorage.setItem('cart', '[]');
    window.dispatchEvent(new Event('cartUpdated'));
    setSelectedBranch(branch);
    setShowBranchList(false);
    toast.success(`تم تغيير الفرع إلى ${branch.name_ar}`);
  };

  const getGuest = () => {
    try { return JSON.parse(localStorage.getItem('guestUser') || '{}'); } catch { return {}; }
  };

  const guest = getGuest();

  const [formData, setFormData] = useState({
    phone: guest.phone || '',
    name: guest.name || '',
    address: guest.address || '',
    apartment: guest.apartment || '',
    floor: guest.floor || '',
  });

  const handleSave = () => {
    setSaving(true);
    const updated = { ...getGuest(), ...formData };
    localStorage.setItem('guestUser', JSON.stringify(updated));
    // احفظ النسخة الاحتياطية بكل صيغ الرقم لضمان استرجاع الاسم المحدَّث دائماً
    if (updated.phone) {
      const p = updated.phone.startsWith('+') ? updated.phone : '+966' + updated.phone.replace(/^0/, '');
      localStorage.setItem(`guest_${p}`, JSON.stringify(updated));
      localStorage.setItem(`guest_${p.replace('+966', '0')}`, JSON.stringify(updated));
      localStorage.setItem(`guest_${p.replace('+', '')}`, JSON.stringify(updated));
    }
    setSaving(false);
    toast.success('تم تحديث البيانات');
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24" dir={lang === 'en' ? 'ltr' : 'rtl'}>
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 pt-4 pb-6 px-5 rounded-b-[1.5rem]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30 flex-shrink-0">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="text-right">
            <h2 className="text-white font-bold text-sm">{guest.name || 'مستخدم'}</h2>
            <p className="text-white/70 text-xs">{guest.phone || 'لم يُحدَّد رقم الجوال'}</p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="px-5 mt-3 mb-4 space-y-2">
      <Link to={createPageUrl('Orders')} className="flex items-center justify-between bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform">
        <ChevronLeft className="w-4 h-4 text-gray-300" />
        <div className="flex items-center gap-3">
          <div>
            <span className="font-semibold text-sm text-gray-800">{lang === 'en' ? 'My Orders' : 'طلباتي'}</span>
            <p className="text-xs text-gray-400">{lang === 'en' ? 'Track and manage your orders' : 'تتبع وإدارة طلباتك'}</p>
          </div>
          <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-orange-500" />
          </div>
        </div>
      </Link>
      </div>

      {/* Branch Selector */}
      <div className="px-5 mb-3">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <button
            onClick={() => setShowBranchList(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3.5 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2">
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showBranchList ? 'rotate-180' : ''}`} />
              <span className="text-sm font-semibold text-orange-500">{selectedBranch ? selectedBranch.name_ar : (lang === 'en' ? 'Not selected' : 'لم يُحدَّد')}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="font-semibold text-sm text-gray-800">{lang === 'en' ? 'Pickup Branch' : 'فرع الاستلام'}</span>
                <p className="text-xs text-gray-400">{lang === 'en' ? 'Change your branch' : 'غيّر فرعك المفضل'}</p>
              </div>
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-orange-500" />
              </div>
            </div>
          </button>

          {showBranchList && (
            <div className="border-t border-gray-100 divide-y divide-gray-50">
              {branches.map(branch => (
                <button
                  key={branch.id}
                  onClick={() => handleBranchChange(branch)}
                  className="w-full flex items-center justify-between px-4 py-3 active:bg-orange-50 transition-colors"
                >
                  {selectedBranch?.id === branch.id && <Check className="w-4 h-4 text-orange-500 flex-shrink-0" />}
                  {selectedBranch?.id !== branch.id && <div className="w-4" />}
                  <span className={`text-sm font-medium ${selectedBranch?.id === branch.id ? 'text-orange-600' : 'text-gray-700'}`}>{branch.name_ar}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Form */}
      <div className="px-5 space-y-3">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50 space-y-4">
        <h3 className="font-bold text-gray-900">{lang === 'en' ? 'My Information' : 'بياناتي'}</h3>

        <div>
          <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'Name' : 'الاسم'}</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={lang === 'en' ? 'Your name' : 'اسمك'}
            className="rounded-xl"
            style={{ color: '#111', textAlign: lang === 'en' ? 'left' : 'right' }}
          />
        </div>

        <div>
          <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'Phone Number' : 'رقم الجوال'}</Label>
          <div className="relative">
            <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="05xxxxxxxx"
              className="pr-10 rounded-xl"
              dir="ltr"
              style={{ textAlign: 'left', color: '#111' }}
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'City' : 'المدينة'}</Label>
          <Input
            value={lang === 'en' ? 'Riyadh' : 'الرياض'}
            disabled
            className="rounded-xl bg-gray-50 text-gray-400"
          />
        </div>

        <div>
          <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'Address' : 'العنوان'}</Label>
          <div className="relative">
            <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder={lang === 'en' ? 'Street / Neighborhood' : 'الشارع / الحي'}
              className="pr-10 rounded-xl"
              style={{ color: '#111', textAlign: lang === 'en' ? 'left' : 'right' }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'Apartment' : 'رقم الشقة'}</Label>
            <Input
              value={formData.apartment}
              onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
              placeholder={lang === 'en' ? 'e.g. 12' : 'مثال: 12'}
              className="rounded-xl"
              style={{ color: '#111', textAlign: lang === 'en' ? 'left' : 'right' }}
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500 mb-1 block">{lang === 'en' ? 'Floor' : 'الدور'}</Label>
            <Input
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
              placeholder={lang === 'en' ? 'e.g. 3' : 'مثال: 3'}
              className="rounded-xl"
              style={{ color: '#111', textAlign: lang === 'en' ? 'left' : 'right' }}
            />
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-orange-500 hover:bg-orange-600 rounded-xl h-11 font-bold"
        >
          {saving ? (lang === 'en' ? 'Saving...' : 'جاري الحفظ...') : (lang === 'en' ? 'Save Data' : 'حفظ البيانات')}
        </Button>
      </div>

        {/* Language Switch */}
        <div className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => switchLang('ar')}
              className={`px-4 py-1.5 rounded-xl text-sm font-bold transition-all ${lang === 'ar' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
            >
              العربية
            </button>
            <button
              onClick={() => switchLang('en')}
              className={`px-4 py-1.5 rounded-xl text-sm font-bold transition-all ${lang === 'en' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
            >
              English
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="font-semibold text-sm text-gray-800">{lang === 'en' ? 'Language' : 'اللغة'}</span>
              <p className="text-xs text-gray-400">{lang === 'en' ? 'تغيير اللغة' : 'Language'}</p>
            </div>
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
              <Languages className="w-5 h-5 text-orange-500" />
            </div>
          </div>
        </div>

        {/* Support */}
        <a
          href="tel:0590264131"
          className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100 flex items-center justify-between active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-2 text-green-600 text-sm font-bold" dir="ltr">
            0590264131
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="font-semibold text-sm text-gray-800">{lang === 'en' ? 'Support' : 'الدعم الفني'}</span>
              <p className="text-xs text-gray-400">{lang === 'en' ? 'Call us anytime' : 'تواصل معنا في أي وقت'}</p>
            </div>
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <Headphones className="w-5 h-5 text-green-500" />
            </div>
          </div>
        </a>

        {/* Logout */}
        <button
          onClick={() => {
            localStorage.removeItem('guestUser');
            sessionStorage.removeItem('userLocation');
            window.location.href = '/';
          }}
          className="w-full flex items-center justify-center gap-2 text-red-400 font-medium text-sm py-3"
        >
          <LogOut className="w-4 h-4" />
          {lang === 'en' ? 'Logout' : 'تسجيل الخروج'}
        </button>
      </div>
    </div>
  );
}