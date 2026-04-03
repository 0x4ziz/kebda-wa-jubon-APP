import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff } from 'lucide-react';

const ADMIN_CREDENTIALS = {
  username: 'kebda-app',
  password: 'Kebda@123#',
};

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem('adminAuth') === 'true') {
      navigate('/admin');
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      sessionStorage.setItem('adminAuth', 'true');
      navigate('/admin');
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-5"
      style={{ direction: 'rtl', background: '#0f0f0f', fontFamily: "'Tajawal', sans-serif" }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src={LOGO_URL} alt="Logo" className="w-40 h-40 object-contain mx-auto mb-2" />
          <h1 className="text-2xl font-extrabold" style={{ color: '#ffffff' }}>لوحة الأدمن</h1>
          <p className="text-sm mt-1" style={{ color: '#6b7280' }}>تسجيل دخول المسؤول</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-3xl p-6 space-y-4"
          style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
        >
          {/* Username */}
          <div>
            <label className="text-xs font-medium block mb-1.5" style={{ color: '#6b7280' }}>اسم المستخدم</label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="username"
                dir="ltr"
                style={{
                  width: '100%',
                  background: '#222222',
                  border: '1px solid #2a2a2a',
                  borderRadius: 12,
                  padding: '12px 40px 12px 16px',
                  color: '#ffffff',
                  fontSize: 13,
                  outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#F5EB32'}
                onBlur={e => e.target.style.borderColor = '#2a2a2a'}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-medium block mb-1.5" style={{ color: '#6b7280' }}>كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                dir="ltr"
                style={{
                  width: '100%',
                  background: '#222222',
                  border: '1px solid #2a2a2a',
                  borderRadius: 12,
                  padding: '12px 40px',
                  color: '#ffffff',
                  fontSize: 13,
                  outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#F5EB32'}
                onBlur={e => e.target.style.borderColor = '#2a2a2a'}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: '#6b7280' }}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-center font-medium rounded-xl py-2" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full font-bold rounded-xl py-3.5 text-base transition-colors mt-2"
            style={{ background: '#F5EB32', color: '#111111' }}
            onMouseEnter={e => e.currentTarget.style.background = '#e8de2a'}
            onMouseLeave={e => e.currentTarget.style.background = '#F5EB32'}
          >
            دخول
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: '#6b7280' }}>
          لوحة تحكم الفروع؟{' '}
          <a href="/BranchLogin" style={{ color: '#F5EB32' }} className="font-medium hover:underline">اضغط هنا</a>
        </p>
      </div>
    </div>
  );
}