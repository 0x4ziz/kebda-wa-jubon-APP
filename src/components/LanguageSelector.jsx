import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/languageContext';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png";

export default function LanguageSelector() {
  const { switchLang } = useLanguage();

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-8" style={{ direction: 'ltr', backgroundColor: '#f5eb32' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xs flex flex-col items-center"
      >
        <img src={LOGO_URL} alt="Logo" className="w-44 h-44 object-contain mb-8" />

        <p className="text-black/70 font-semibold mb-4 text-center text-base">اختر اللغة / Select Language</p>

        <div className="w-full space-y-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => switchLang('ar')}
            className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl text-lg flex items-center justify-between px-5 transition-colors shadow-lg shadow-orange-200"
          >
            <span>🇸🇦</span>
            <span>العربية</span>
            <span className="text-orange-200 text-sm">Arabic</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => switchLang('en')}
            className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl text-lg flex items-center justify-between px-5 transition-colors shadow-lg shadow-orange-200"
          >
            <span>🇺🇸</span>
            <span>English</span>
            <span className="text-orange-200 text-sm">الإنجليزية</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}