import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MatbaqMaasubModal({ type, items, onClose, onAddToCart }) {
  // type: 'maasub' | 'matbaq'
  const title = type === 'maasub' ? 'معصوب' : 'مطبق';
  const emoji = type === 'maasub' ? '🍯' : '🥙';

  const [quantities, setQuantities] = useState({});
  const [added, setAdded] = useState({});

  const getQty = (id) => quantities[id] || 1;

  const setQty = (id, val) =>
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, val) }));

  const handleAdd = (item) => {
    onAddToCart({
      item_id: item.id,
      name_ar: item.name_ar,
      name_en: item.name_en,
      price: item.price,
      image_url: item.image_url,
      quantity: getQty(item.id),
      category: item.category,
      additions: [],
    });
    setAdded((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => setAdded((prev) => ({ ...prev, [item.id]: false })), 1500);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg bg-white rounded-t-3xl flex flex-col"
          style={{ maxHeight: 'calc(100dvh - env(safe-area-inset-top, 20px) - 60px)' }}
        >
          {/* Handle */}
          <div className="flex-shrink-0 pt-4 px-5 pb-3 border-b border-gray-100">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-xl text-gray-900 flex items-center gap-2">
                <span>{emoji}</span>
                {title}
              </h2>
              <button onClick={onClose} className="p-1.5 rounded-full bg-gray-100">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Items list */}
          <div className="overflow-y-auto flex-1 min-h-0 px-5 py-4 space-y-3">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                className="bg-gray-50 rounded-2xl p-3 flex items-center gap-3"
              >
                {/* Image */}
                <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-100">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <span className="text-2xl">{emoji}</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm leading-tight">{item.name_ar}</p>
                  {item.calories > 0 && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span className="text-[11px] text-gray-400">{item.calories} سعرة</span>
                    </div>
                  )}
                  <p className="text-orange-500 font-extrabold text-sm mt-1">
                    {item.price} <span className="text-[10px] font-medium text-gray-400">ر.س</span>
                  </p>
                </div>

                {/* Qty + Add */}
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setQty(item.id, getQty(item.id) - 1)}
                      className="w-6 h-6 rounded-lg bg-white border border-gray-200 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3 text-gray-600" />
                    </button>
                    <span className="w-5 text-center font-bold text-sm">{getQty(item.id)}</span>
                    <button
                      onClick={() => setQty(item.id, getQty(item.id) + 1)}
                      className="w-6 h-6 rounded-lg bg-orange-500 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3 text-white" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleAdd(item)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      added[item.id]
                        ? 'bg-green-500 text-white'
                        : 'bg-orange-500 text-white'
                    }`}
                  >
                    {added[item.id] ? '✓ تمت' : 'أضف'}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex-shrink-0 px-5 pt-3 pb-6 bg-white border-t border-gray-100"
            style={{ paddingBottom: 'max(1.5rem, calc(env(safe-area-inset-bottom) + 80px))' }}>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full h-12 rounded-2xl font-bold text-gray-700"
            >
              تم
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}