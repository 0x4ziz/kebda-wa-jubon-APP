import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useLanguage } from '@/lib/languageContext';

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const { lang } = useLanguage();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      className="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm border border-gray-50"
    >
      {/* Item image */}
      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover rounded-xl" />
        ) : (
          <span className="text-2xl">🥘</span>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-gray-900 text-sm truncate">{lang === 'en' && item.name_en ? item.name_en : item.name_ar}</h4>
        {item.additions && item.additions.length > 0 && (
          <p className="text-xs text-gray-400 mt-0.5">
            {item.additions.join(' • ')}
          </p>
        )}
        <p className="text-orange-500 font-extrabold text-sm mt-0.5">
          {(item.price * item.quantity).toFixed(2)} {lang === 'en' ? 'SAR' : 'ر.س'}
        </p>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center gap-1.5">
        {item.quantity === 1 ? (
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => onRemove(item.item_id)}
            className="w-7 h-7 rounded-lg bg-red-50 text-red-500 flex items-center justify-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => onDecrease(item.item_id)}
            className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center"
          >
            <Minus className="w-3.5 h-3.5" />
          </motion.button>
        )}
        <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => onIncrease(item.item_id)}
          className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center"
        >
          <Plus className="w-3.5 h-3.5" />
        </motion.button>
      </div>
    </motion.div>
  );
}