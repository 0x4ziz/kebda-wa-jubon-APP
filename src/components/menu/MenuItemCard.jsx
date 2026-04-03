import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Flame, Star } from 'lucide-react';
import AdditionsModal from './AdditionsModal';
import ProductReviewsModal from './ProductReviewsModal';
import BranchPickerModal from './BranchPickerModal';
import { useLanguage } from '@/lib/languageContext';

const CATEGORY_EMOJI = {
  plates: '🥘', sandwiches: '🥪', sarukh_saj: '🌯', fresh_juices: '🧃',
  hot_drinks: '☕', cold_drinks: '🥤', bread: '🫓', matbaq_maasub: '🥙',
};

export default function MenuItemCard({ item, onAddToCart, allItems = [] }) {
  const [showModal, setShowModal] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [showBranchPicker, setShowBranchPicker] = useState(false);
  const [pendingCartItem, setPendingCartItem] = useState(null);
  const { lang } = useLanguage();

  const isBreadMalouh = item.name_ar === 'خبز ملوح';
  const isFoodCategory = ['sandwiches', 'sarukh_saj', 'plates', 'cold_drinks', 'fresh_juices', 'matbaq_maasub'].includes(item.category) || isBreadMalouh;
  const isDuplicate = allItems.filter(i => i.name_ar === item.name_ar && i.category !== item.category).length > 0;

  const categoryLabels = {
    sandwiches: lang === 'en' ? 'Sandwich' : 'سندويش',
    sarukh_saj: lang === 'en' ? 'Sarukh Saj' : 'صاروخ صاج',
    plates: lang === 'en' ? 'Plate' : 'صحن',
    bread: lang === 'en' ? 'Bread' : 'خبز',
    hot_drinks: lang === 'en' ? 'Hot Drink' : 'مشروب ساخن',
    cold_drinks: lang === 'en' ? 'Cold Drink' : 'مشروب بارد',
    fresh_juices: lang === 'en' ? 'Juice' : 'عصير',
    matbaq_maasub: lang === 'en' ? 'Matbaq/Maasub' : 'مطبق/معصوب'
  };

  const ensureBranch = () => {
    return !!sessionStorage.getItem('selectedMenuBranch');
  };

  const handleCardClick = (e) => {
    // Don't trigger if clicking star or plus buttons
    if (e.target.closest('[data-action]')) return;
    handleAddClick();
  };

  const handleAddClick = () => {
    if (isFoodCategory) {
      setShowModal(true);
    } else {
      finalizeAdd({ ...item, additions: [] });
    }
  };

  const finalizeAdd = (cartItem) => {
    if (!ensureBranch()) {
      setPendingCartItem(cartItem);
      setShowBranchPicker(true);
      return;
    }
    onAddToCart(cartItem);
  };

  const handleConfirm = (cartItem) => {
    setShowModal(false);
    finalizeAdd(cartItem);
  };

  const handleBranchSelected = () => {
    setShowBranchPicker(false);
    if (pendingCartItem) {
      onAddToCart(pendingCartItem);
      setPendingCartItem(null);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleCardClick}
        className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-50 hover:shadow-md transition-shadow duration-300 cursor-pointer active:scale-[0.98]"
      >
        {/* Image area */}
        <div className="relative h-36 bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center overflow-hidden">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name_ar}
              className="w-full h-full object-cover"
              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            />
          ) : null}
          <div className="text-5xl opacity-60 w-full h-full items-center justify-center" style={{ display: item.image_url ? 'none' : 'flex' }}>
            {CATEGORY_EMOJI[item.category] || '🍽️'}
          </div>
          {item.is_featured && (
            <div className="absolute top-2 right-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {lang === 'en' ? 'Special Offer' : 'عرض خاص'}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3">
          <div className="flex items-start gap-1.5">
            <h3 className="font-bold text-gray-900 text-sm leading-tight line-clamp-1 flex-1">
              {lang === 'en' && item.name_en ? item.name_en : item.name_ar}
            </h3>
            {isDuplicate && (
              <span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md whitespace-nowrap font-medium flex-shrink-0">
                {categoryLabels[item.category]}
              </span>
            )}
          </div>
          {item.name_en && lang !== 'en' && (
            <p className="text-[11px] text-gray-400 mt-0.5" style={{ direction: 'ltr', textAlign: 'right' }}>{item.name_en}</p>
          )}

          {item.calories > 0 && (
            <div className="flex items-center gap-1 mt-1.5">
              <Flame className="w-3 h-3 text-orange-400" />
              <span className="text-[11px] text-gray-400">{item.calories} {lang === 'en' ? 'cal' : 'سعرة'}</span>
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <span className="text-orange-600 font-extrabold text-base">
              {item.price} <span className="text-[10px] font-medium text-gray-400">{lang === 'en' ? 'SAR' : 'ر.س'}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <motion.button
                data-action="reviews"
                whileTap={{ scale: 0.85 }}
                onClick={(e) => { e.stopPropagation(); setShowReviews(true); }}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-xl flex items-center justify-center transition-colors"
              >
                <Star className="w-3.5 h-3.5" />
              </motion.button>
              <motion.button
                data-action="add"
                whileTap={{ scale: 0.85 }}
                onClick={(e) => { e.stopPropagation(); handleAddClick(); }}
                className="w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-200 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {showModal && (
        <AdditionsModal item={item} onClose={() => setShowModal(false)} onConfirm={handleConfirm} />
      )}
      {showReviews && (
        <ProductReviewsModal item={item} onClose={() => setShowReviews(false)} />
      )}
      <BranchPickerModal
        open={showBranchPicker}
        onClose={() => { setShowBranchPicker(false); setPendingCartItem(null); }}
        onSelect={handleBranchSelected}
      />
    </>
  );
}