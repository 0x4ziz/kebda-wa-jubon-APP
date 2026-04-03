import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Phone, ArrowLeft, User, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/languageContext';

export default function PhoneVerificationGate({ onVerified }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('guestUser');
    return saved ? 'welcome' : 'phone';
  });
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState(() => {
    const saved = localStorage.getItem('guestUser');
    return saved ? JSON.parse(saved).name : '';
  });
  const [loading, setLoading] = useState(false);

  const formatPhone = (raw) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) return '+966' + digits.slice(1);
    if (digits.startsWith('966')) return '+' + digits;
    if (digits.startsWith('+966')) return digits;
    return '+966' + digits;
  };

  const handleSendOtp = async () => {
    const formatted = formatPhone(phone);
    if (formatted.length < 12) {
      toast.error('أدخل رقم جوال صحيح');
      return;
    }
    setLoading(true);
    try {
      const res = await base44.functions.invoke('sendOtp', { action: 'send', phone: formatted });
      if (res.data.success) {
        setPhone(formatted);
        // تحقق من العميل القديم قبل الذهاب للـ OTP
        const savedUser = localStorage.getItem('guestUser');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          if (user.phone === formatted) {
            setSavedName(user.name);
            setStep('otp');
            return;
          }
        }
        setStep('otp');
        toast.success('تم إرسال كود التحقق');
      } else {
        toast.error(res.data.error || 'حدث خطأ في الإرسال');
      }
    } catch (err) {
      toast.error('تعذر إرسال الكود، تأكد من الرقم وحاول مجدداً');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) {
      toast.error('أدخل الكود كاملاً');
      return;
    }
    setLoading(true);
    try {
      const res = await base44.functions.invoke('sendOtp', { action: 'verify', phone, otp });
      if (res.data.success) {
        // أولاً: تحقق من guestUser الحالي إذا كان نفس الرقم
        const currentUser = localStorage.getItem('guestUser');
        if (currentUser) {
          const parsed = JSON.parse(currentUser);
          if (parsed.phone === phone && parsed.name) {
            setSavedName(parsed.name);
            setStep('welcome');
            return;
          }
        }
        // ثانياً: ابحث في النسخة الاحتياطية المحلية المرتبطة بالرقم
        const backupVariants = [phone, phone.replace('+966', '0'), phone.replace('+', '')];
        for (const v of backupVariants) {
          const backup = localStorage.getItem(`guest_${v}`);
          if (backup) {
            const parsed = JSON.parse(backup);
            if (parsed.name) {
              const userData = { ...parsed, phone };
              localStorage.setItem('guestUser', JSON.stringify(userData));
              setSavedName(parsed.name);
              setStep('welcome');
              return;
            }
          }
        }
        // ثالثاً: لا يوجد بيانات محلية → اطلب الاسم فقط للمرة الأولى
        setStep('name');
      } else {
        toast.error(res.data.message || 'الكود غير صحيح');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = () => {
    if (!name.trim()) {
      toast.error('أدخل اسمك');
      return;
    }
    const userData = { phone, name: name.trim() };
    localStorage.setItem('guestUser', JSON.stringify(userData));
    // احفظ نسخ احتياطية بكل صيغ الرقم
    localStorage.setItem(`guest_${phone}`, JSON.stringify(userData));
    localStorage.setItem(`guest_${phone.replace('+966', '0')}`, JSON.stringify(userData));
    localStorage.setItem(`guest_${phone.replace('+', '')}`, JSON.stringify(userData));
    setSavedName(name.trim());
    setStep('welcome');
  };

  const handleWelcomeComplete = () => {
    const saved = localStorage.getItem('guestUser');
    const userData = saved ? JSON.parse(saved) : { phone, name: savedName };
    onVerified(userData);
  };

  const textAlign = t.dir === 'ltr' ? 'text-left' : 'text-right';

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6" dir={t.dir}>
      <AnimatePresence mode="wait">

        {step === 'phone' && (
          <motion.div
            key="phone"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`w-full max-w-sm ${textAlign}`}
          >
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Phone className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">{t.welcome}</h2>
            <p className="text-gray-400 text-sm text-center mb-8">{t.enterPhone}</p>

            <label className={`text-xs text-gray-500 mb-1 block ${textAlign}`}>{t.phoneLabel}</label>
            <div className="relative mb-6">
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">🇸🇦 +966</span>
              <input
                type="tel"
                value={phone.replace(/^\+966/, '').replace(/^966/, '')}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="5xxxxxxxx"
                className="w-full border border-gray-200 rounded-xl py-3.5 pr-20 pl-4 text-left text-gray-900 focus:outline-none focus:border-orange-400 text-base"
                style={{ color: '#111' }}
                dir="ltr"
                maxLength={10}
              />
            </div>

            <button
              onClick={handleSendOtp}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl py-3.5 text-base transition-colors disabled:opacity-60"
            >
              {loading ? t.sending : t.sendOtp}
            </button>
          </motion.div>
        )}

        {step === 'otp' && (
          <motion.div
            key="otp"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`w-full max-w-sm ${textAlign}`}
          >
            <button onClick={() => setStep('phone')} className="flex items-center gap-1 text-gray-400 text-sm mb-6">
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </button>
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">{t.verifyPhone}</h2>
            <p className="text-gray-400 text-sm text-center mb-2">{t.otpSentTo}</p>
            <p className="text-orange-500 font-bold text-center mb-8 dir-ltr">{phone}</p>

            <label className={`text-xs text-gray-500 mb-1 block ${textAlign}`}>{t.otpLabel}</label>
            <input
              type="number"
              value={otp}
              onChange={(e) => setOtp(e.target.value.slice(0, 10))}
              placeholder="----"
              className="w-full border border-gray-200 rounded-xl py-3.5 px-4 text-center text-gray-900 focus:outline-none focus:border-orange-400 text-2xl tracking-widest mb-6 font-bold"
              style={{ color: '#111' }}
              dir="ltr"
            />

            <button
              onClick={handleVerifyOtp}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl py-3.5 text-base transition-colors disabled:opacity-60"
            >
              {loading ? t.verifying : t.confirm}
            </button>

            <button onClick={handleSendOtp} className="w-full text-center text-gray-400 text-sm mt-4">
              {t.resendOtp}
            </button>
          </motion.div>
        )}

        {step === 'name' && (
          <motion.div
            key="name"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`w-full max-w-sm ${textAlign}`}
          >
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <User className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">{t.whatsYourName}</h2>
            <p className="text-gray-400 text-sm text-center mb-8">{t.enterName}</p>

            <label className={`text-xs text-gray-500 mb-1 block ${textAlign}`}>{t.nameLabel}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className={`w-full border border-gray-200 rounded-xl py-3.5 px-4 ${textAlign} text-gray-900 focus:outline-none focus:border-orange-400 text-base mb-6`}
              style={{ color: '#111' }}
            />

            <button
              onClick={handleSaveName}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl py-3.5 text-base transition-colors"
            >
              {t.startOrder}
            </button>
          </motion.div>
        )}

        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`w-full max-w-sm ${textAlign}`}
          >
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-1">{t.welcomeBack}</h2>
            <p className="text-2xl font-bold text-orange-500 text-center mb-8">{savedName}</p>

            <button
              onClick={handleWelcomeComplete}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl py-3.5 text-base transition-colors"
            >
              {t.startShopping}
            </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}