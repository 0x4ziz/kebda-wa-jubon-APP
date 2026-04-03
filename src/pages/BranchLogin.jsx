import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, Store } from 'lucide-react';
import { motion } from 'framer-motion';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

// بيانات الدخول لكل فرع — عدّل الأسماء وكلمات المرور كما تريد
const BRANCH_CREDENTIALS = [
  { username: 'ghaderbranch',     password: 'Ghader@123',          branch_name: 'الرياض - حي الغدير' },
  { username: 'sahafabranch',     password: 'Sahafa@1234',          branch_name: 'الرياض - حي الصحافة' },
  { username: 'mursalatbranch',   password: 'Mursalat@12345',       branch_name: 'الرياض - حي المرسلات' },
  { username: 'fahadbranch',      password: 'Fahad@123456',          branch_name: 'الرياض - حي الملك فهد' },
  { username: 'sulaimanyabranch', password: 'Sulaimanya@1234567',   branch_name: 'الرياض - السليمانية' },
];

export default function BranchLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const session = sessionStorage.getItem('branchAuth');
    if (session) navigate('/BranchDashboard');
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const match = BRANCH_CREDENTIALS.find(
      c => c.username === username.trim() && c.password === password
    );
    if (match) {
      sessionStorage.setItem('branchAuth', JSON.stringify({ username: match.username, branch_name: match.branch_name }));
      navigate('/BranchDashboard');
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-5"
      style={{ direction: 'rtl', background: '#0F1117', fontFamily: "'Tajawal', sans-serif" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-sm"
      >
        {/* Logo + Title */}
        <div className="text-center mb-8">
          <img src={LOGO_URL} alt="Logo" className="w-40 h-40 object-contain mx-auto mb-2" />
          <h1 className="text-2xl font-black text-white">لوحة تحكم الفرع</h1>
          <p className="text-gray-500 text-sm mt-1">سجّل دخولك للوصول إلى طلبات فرعك</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-[#1C1F28] rounded-3xl p-6 border border-white/10 shadow-xl space-y-4"
        >
          {/* Username */}
          <div>
            <label className="text-xs font-medium text-gray-400 block mb-1.5">اسم المستخدم</label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="branch-1"
                dir="ltr"
                autoComplete="username"
                className="w-full rounded-xl py-3 pr-10 pl-4 text-sm text-gray-200 bg-white/5 border border-white/10 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-medium text-gray-400 block mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                dir="ltr"
                autoComplete="current-password"
                className="w-full rounded-xl py-3 pr-10 pl-10 text-sm text-gray-200 bg-white/5 border border-white/10 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-400 text-xs text-center font-medium bg-red-500/10 border border-red-500/20 rounded-xl py-2"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            className="w-full bg-amber-400 hover:bg-amber-500 text-gray-900 font-black rounded-xl py-3.5 text-base transition-colors mt-2 flex items-center justify-center gap-2"
          >
            <Store className="w-4 h-4" />
            دخول للوحة الفرع
          </button>
        </form>

        <p className="text-center text-gray-700 text-xs mt-6">
          للدخول إلى لوحة الأدمن الرئيسية{' '}
          <a href="/admin-login" className="text-amber-400 hover:underline font-medium">اضغط هنا</a>
        </p>
      </motion.div>
    </div>
  );
}