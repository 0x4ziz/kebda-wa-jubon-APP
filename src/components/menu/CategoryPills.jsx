import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/languageContext';

const categories = [
  { id: 'all', label: 'الكل', label_en: 'View All', emoji: '🍽️' },
  { id: 'plates', label: 'صحون', label_en: 'Plates', emoji: '🥘' },
  { id: 'sandwiches', label: 'سندويشات', label_en: 'Sandwiches', emoji: '🥪' },
  { id: 'sarukh_saj', label: 'صاروخ صاج', label_en: 'Sarukh Saj', emoji: '🌯' },
  { id: 'matbaq_maasub', label: 'مطبق و معصوب', label_en: 'Matbaq & Maasub', emoji: '🥙' },
  { id: 'fresh_juices', label: 'عصيرات', label_en: 'Fresh Juices', emoji: '🧃' },
  { id: 'hot_drinks', label: 'مشروبات ساخنة', label_en: 'Hot Drinks', emoji: '☕' },
  { id: 'cold_drinks', label: 'مشروبات باردة', label_en: 'Cold Drinks', emoji: '🥤' },
  { id: 'bread', label: 'خبز', label_en: 'Bread', emoji: '🫓' },
];

export default function CategoryPills({ selected, onSelect }) {
  const { lang } = useLanguage();
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide px-1" style={{ direction: lang === 'en' ? 'ltr' : 'rtl' }}>
      {categories.map((cat) => {
        const isActive = selected === cat.id;
        return (
          <motion.button
            key={cat.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(cat.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
              isActive
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-200'
                : 'bg-white text-gray-600 border border-gray-100 hover:border-orange-200'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{lang === 'en' ? cat.label_en : cat.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}