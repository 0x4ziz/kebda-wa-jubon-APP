import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/languageContext';

const WITHOUT_OPTIONS = [
  { id: 'no_onion', label: 'بدون بصل', label_en: 'No Onion' },
  { id: 'no_tomato', label: 'بدون طماطم', label_en: 'No Tomato' },
  { id: 'no_vegetables', label: 'بدون خضار', label_en: 'No Vegetables' },
  { id: 'no_green_pepper', label: 'بدون فلفل أخضر', label_en: 'No Green Pepper' },
];

// For "جبن أبيض مع طحينة" - all 3 cheese options (free, pick one)
const CHEESE_OPTIONS_FULL = [
  { id: 'cheese_white_liquid', label: 'جبن سائل أبيض', label_en: 'White Liquid Cheese', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
  { id: 'cheese_cheddar', label: 'جبن شيدر', label_en: 'Cheddar Cheese', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
  { id: 'cheese_salty', label: 'جبن أبيض مالح', label_en: 'White Salty Cheese', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
];

// For all other food items - only white liquid cheese, paid
const CHEESE_OPTIONS_DEFAULT = [
  { id: 'cheese_white', label: 'جبن سائل أبيض', label_en: 'White Liquid Cheese', prices: { sandwiches: 1, sarukh_saj: 1, plates: 2 } },
];

const ADDITION_OPTIONS = [
  { id: 'shatta', label: 'إضافة شطة', label_en: 'Add Hot Sauce', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
  { id: 'tahini', label: 'إضافة طحينية', label_en: 'Add Tahini', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
  { id: 'lemon', label: 'إضافة ليمون', label_en: 'Add Lemon', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
  { id: 'hot_pepper', label: 'إضافة فلفل حار', label_en: 'Add Chili Pepper', prices: { sandwiches: 0, sarukh_saj: 0, plates: 0 } },
];

// Only صامولي and صاج
const BREAD_OPTIONS = [
  { id: 'bread_samoli', label: 'خبز صامولي', label_en: 'Samoli Bread' },
  { id: 'bread_saj', label: 'خبز صاج', label_en: 'Saj Bread' },
  { id: 'bread_barr', label: 'خبز بر', label_en: 'Barr Bread' },
];

const JUICE_SIZES = {
  'عصير برتقال': { small: { price: 10, calories: 110 }, large: { price: 15, calories: 220 } },
  'عصير برتقال خلاط': { small: { price: 4.50, calories: 186 }, large: { price: 7, calories: 310 } },
  'عصير برتقال كيس': { small: { price: 6, calories: 120 }, large: { price: 11, calories: 240 } },
  'عصير كوكتيل': { small: { price: 5, calories: 250 }, large: { price: 10, calories: 500 } },
  'موز بالحليب': { small: { price: 5, calories: 220 }, large: { price: 10, calories: 440 } },
  'شمام بالحليب': { small: { price: 5, calories: 150 }, large: { price: 10, calories: 300 } },
  'عصير رمان': { small: { price: 14, calories: 130 }, large: { price: 20, calories: 260 } },
  'عصير ليمون': { small: { price: 10, calories: 60 }, large: { price: 15, calories: 120 } },
  'عصير تفاح': { small: { price: 12, calories: 120 }, large: { price: 18, calories: 240 } },
  'عصير جزر': { small: { price: 10, calories: 90 }, large: { price: 15, calories: 180 } },
  'عصير مانجو': { small: { price: 14, calories: 150 }, large: { price: 20, calories: 300 } },
  'عصير كيوي': { small: { price: 14, calories: 100 }, large: { price: 20, calories: 200 } },
  'عصير فراولة': { small: { price: 14, calories: 120 }, large: { price: 20, calories: 240 } },
  'عصير أفوكادو': { small: { price: 16, calories: 200 }, large: { price: 24, calories: 400 } },
  'عصير موز': { small: { price: 12, calories: 180 }, large: { price: 18, calories: 360 } },
  'عصير بطيخ': { small: { price: 10, calories: 80 }, large: { price: 15, calories: 160 } },
  'عصير خوخ': { small: { price: 12, calories: 100 }, large: { price: 18, calories: 200 } },
};

const BREAD_MALOUH_OPTIONS = [
  { id: 'plain', label: 'سادة', label_en: 'Plain', extra: 0 },
  { id: 'cheese', label: 'جبن', label_en: 'Cheese', extra: 3 },
  { id: 'egg', label: 'بيض', label_en: 'Egg', extra: 3 },
];

const COLD_DRINK_OPTIONS = [
  { id: 'pepsi', label: 'بيبسي', label_en: 'Pepsi' },
  { id: 'citrus', label: 'حمضيات', label_en: 'Citrus' },
  { id: 'seven_up', label: 'سفن أب', label_en: '7UP' },
  { id: 'kinza', label: 'كينزا', label_en: 'Kinza' },
];

const FALAFEL_TYPE_OPTIONS = [
  { id: 'normal', label: 'عادي', label_en: 'Regular', extra: 0 },
  { id: 'egg', label: 'بيض', label_en: 'Egg', extra: 1 },
  { id: 'hummus', label: 'حمص', label_en: 'Hummus', extra: 1 },
];
// يمكن اختيار أكثر من خيار للفلافل

function getAdditionLabel(addition, category, lang) {
  const price = addition.prices?.[category] ?? 0;
  const label = lang === 'en' ? (addition.label_en || addition.label) : addition.label;
  if (price > 0) return lang === 'en' ? `${label} (+${price} SAR)` : `${label} (+${price} ر.س)`;
  return label;
}

function getAdditionPrice(addition, category) {
  return addition.prices?.[category] ?? 0;
}

export default function AdditionsModal({ item, onClose, onConfirm }) {
  const { lang } = useLanguage();
  const category = item.category;
  const isFoodCategory = ['sandwiches', 'sarukh_saj', 'plates'].includes(category);
  const isColdDrink = category === 'cold_drinks' && item.name_ar === 'مشروب غازي';
  const isBreadMalouh = item.name_ar === 'خبز ملوح';
  // Always show size selector for all fresh juices, fallback to item price if not in list
  const defaultJuiceSizes = { small: { price: item.price, calories: 0 }, large: { price: Math.round(item.price * 1.5), calories: 0 } };
  const juiceSizes = category === 'fresh_juices' ? (JUICE_SIZES[item.name_ar] || defaultJuiceSizes) : null;

  // Cheese logic
  const CHEESE_FREE_ITEMS = ['جبن ابيض مع طحينة', 'جبن أبيض مع طحينة', 'جبن سائل سادة', 'جبن مربى'];
  const isCheeseTahini = CHEESE_FREE_ITEMS.includes(item.name_ar);
  const CHEESE_OPTIONS = isCheeseTahini ? CHEESE_OPTIONS_FULL : CHEESE_OPTIONS_DEFAULT;

  const isFalafelSandwich = item.name_ar === 'فلافل ساندوتش';
  const isFalafelPlate = item.name_ar === 'فلافل صحن';
  const isFalafelRocket = item.name_ar === 'صاروخ فلافل';

  const [quantity, setQuantity] = useState(1);
  const [withouts, setWithouts] = useState([]);
  const [additions, setAdditions] = useState([]);
  const [selectedCheese, setSelectedCheese] = useState(null);
  const [breadType, setBreadType] = useState('bread_samoli');
  const [coldDrink, setColdDrink] = useState(null);
  const [juiceSize, setJuiceSize] = useState('small');
  const [breadMalouhType, setBreadMalouhType] = useState('plain');
  const [falafelTypes, setFalafelTypes] = useState(['normal']);

  const toggleWithout = (id) => {
    setWithouts(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleAddition = (id) => {
    setAdditions(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const cheeseExtra = selectedCheese ? (CHEESE_OPTIONS.find(c => c.id === selectedCheese)?.prices[category] ?? 0) : 0;

  const extraCost = additions.reduce((sum, addId) => {
    const opt = ADDITION_OPTIONS.find(a => a.id === addId);
    return sum + (opt ? getAdditionPrice(opt, category) : 0);
  }, 0) + cheeseExtra;

  const breadMalouhExtra = isBreadMalouh ? (BREAD_MALOUH_OPTIONS.find(o => o.id === breadMalouhType)?.extra || 0) : 0;
  const falafelExtra = (isFalafelSandwich || isFalafelPlate || isFalafelRocket)
    ? falafelTypes.filter(id => id !== 'normal').reduce((sum, id) => {
        const opt = FALAFEL_TYPE_OPTIONS.find(o => o.id === id);
        return sum + (opt?.extra || 0);
      }, 0)
    : 0;
  const basePrice = juiceSizes ? juiceSizes[juiceSize].price : item.price;
  const unitPrice = basePrice + extraCost + breadMalouhExtra + falafelExtra;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    const selectedAdditions = [];
    withouts.forEach(id => {
      const opt = WITHOUT_OPTIONS.find(o => o.id === id);
      if (opt) selectedAdditions.push(opt.label);
    });
    if (selectedCheese) {
      const cheeseOpt = CHEESE_OPTIONS.find(o => o.id === selectedCheese);
      if (cheeseOpt) {
        const price = cheeseOpt.prices[category] ?? 0;
        selectedAdditions.push(price > 0 ? `${cheeseOpt.label} (+${price} ر.س)` : cheeseOpt.label);
      }
    }
    additions.forEach(id => {
      const opt = ADDITION_OPTIONS.find(o => o.id === id);
      if (opt) selectedAdditions.push(getAdditionLabel(opt, category, lang));
    });
    if (category === 'sandwiches') {
      const bread = BREAD_OPTIONS.find(b => b.id === breadType);
      if (bread) selectedAdditions.push(bread.label);
    }
    if (isBreadMalouh) {
      const opt = BREAD_MALOUH_OPTIONS.find(o => o.id === breadMalouhType);
      if (opt) selectedAdditions.push(opt.label);
    }
    if (isFalafelSandwich || isFalafelPlate || isFalafelRocket) {
      falafelTypes.forEach(id => {
        const opt = FALAFEL_TYPE_OPTIONS.find(o => o.id === id);
        if (opt) selectedAdditions.push(opt.label);
      });
    }
    if (isColdDrink && coldDrink) {
      const drink = COLD_DRINK_OPTIONS.find(d => d.id === coldDrink);
      if (drink) selectedAdditions.push(drink.label);
    }
    if (juiceSizes) {
      selectedAdditions.push(juiceSize === 'small' ? 'صغير' : 'كبير');
    }

    onConfirm({
      item_id: item.id,
      name_ar: item.name_ar,
      name_en: item.name_en,
      price: unitPrice,
      image_url: item.image_url,
      quantity,
      category: item.category,
      additions: selectedAdditions,
    });
  };

  if (!isFoodCategory && !isColdDrink && !juiceSizes && !isBreadMalouh) {
    onConfirm({
      item_id: item.id,
      name_ar: item.name_ar,
      name_en: item.name_en,
      price: item.price,
      image_url: item.image_url,
      quantity: 1,
      category: item.category,
      additions: [],
    });
    return null;
  }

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
          style={{ maxHeight: 'calc(100dvh - env(safe-area-inset-top, 20px) - 80px)' }}
        >
          {/* Scrollable content */}
          <div className="overflow-y-auto flex-1 min-h-0 px-5 pt-4">
          {/* Handle */}
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-3" />

          {/* Product Image */}
          {item.image_url && (
            <div className="relative h-40 rounded-2xl overflow-hidden mb-3 bg-gradient-to-br from-orange-50 to-amber-50">
              <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover" onError={e => e.target.style.display = 'none'} />
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-extrabold text-lg text-gray-900">{lang === 'en' && item.name_en ? item.name_en : item.name_ar}</h2>
            <button onClick={onClose} className="p-1.5 rounded-full bg-gray-100">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <p className="text-orange-600 font-bold text-base mb-4">{item.price} {lang === 'en' ? 'SAR' : 'ر.س'}</p>

          {/* Without options – food only */}
          {isFoodCategory && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Without' : 'الإضافات بدون'}</h3>
              <div className="flex flex-wrap gap-2">
                {WITHOUT_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => toggleWithout(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${
                      withouts.includes(opt.id)
                        ? 'bg-gray-800 text-white border-gray-800'
                        : 'bg-white text-gray-600 border-gray-200'
                    }`}
                  >
                    {lang === 'en' ? opt.label_en : opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cheese options – food only */}
          {isFoodCategory && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">
                {lang === 'en' ? 'Cheese Type' : 'نوع الجبن'}{' '}
                {isCheeseTahini
                  ? <span className="text-green-600 font-normal text-xs">{lang === 'en' ? '(optional - free)' : '(اختياري - مجاني)'}</span>
                  : <span className="text-gray-400 font-normal text-xs">{lang === 'en' ? `(optional - +${CHEESE_OPTIONS[0]?.prices[category] || 1} SAR)` : `(اختياري - +${CHEESE_OPTIONS[0]?.prices[category] || 1} ر.س)`}</span>
                }
              </h3>
              <div className="flex flex-col gap-2">
                {CHEESE_OPTIONS.map(opt => {
                  const price = opt.prices[category] ?? 0;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedCheese(prev => prev === opt.id ? null : opt.id)}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        selectedCheese === opt.id
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <span className={`text-xs ${selectedCheese === opt.id ? 'text-orange-100' : price > 0 ? 'text-orange-500' : 'text-green-600'}`}>
                        {price > 0 ? `+${price} ${lang === 'en' ? 'SAR' : 'ر.س'}` : (lang === 'en' ? 'Free' : 'مجاني')}
                      </span>
                      <span>{lang === 'en' ? (opt.label_en || opt.label) : opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Additions – food only */}
          {isFoodCategory && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Additions' : 'الإضافات'}</h3>
              <div className="flex flex-col gap-2">
                {ADDITION_OPTIONS.map(opt => {
                  const price = getAdditionPrice(opt, category);
                  const label = getAdditionLabel(opt, category, lang);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => toggleAddition(opt.id)}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        additions.includes(opt.id)
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <span>{label}</span>
                      {price > 0 && (
                        <span className={`text-xs ${additions.includes(opt.id) ? 'text-orange-100' : 'text-orange-500'}`}>
                          +{price} {lang === 'en' ? 'SAR' : 'ر.س'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Falafel type selector – multi select */}
          {(isFalafelSandwich || isFalafelPlate || isFalafelRocket) && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Type' : 'النوع'} <span className="text-gray-400 font-normal text-xs">{lang === 'en' ? '(multiple allowed)' : '(يمكن اختيار أكثر من نوع)'}</span></h3>
              <div className="flex flex-wrap gap-2">
                {FALAFEL_TYPE_OPTIONS.map(opt => {
                  const selected = falafelTypes.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setFalafelTypes(prev => {
                          if (prev.includes(opt.id)) {
                            const next = prev.filter(x => x !== opt.id);
                            return next.length === 0 ? ['normal'] : next;
                          }
                          return [...prev.filter(x => x !== 'normal'), opt.id].length === 0 ? ['normal'] : [...prev.filter(x => x !== 'normal'), opt.id];
                        });
                      }}
                      className={`flex flex-col items-center px-5 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                        selected
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <span>{lang === 'en' ? opt.label_en : opt.label}</span>
                      {opt.extra > 0 && (
                        <span className={`text-xs mt-0.5 ${selected ? 'text-orange-100' : 'text-orange-500'}`}>
                          +{opt.extra} {lang === 'en' ? 'SAR' : 'ر.س'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bread Malouh type selector */}
          {isBreadMalouh && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Type' : 'النوع'}</h3>
              <div className="flex flex-wrap gap-2">
                {BREAD_MALOUH_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setBreadMalouhType(opt.id)}
                    className={`flex flex-col items-center px-5 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                      breadMalouhType === opt.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    <span>{lang === 'en' ? opt.label_en : opt.label}</span>
                    {opt.extra > 0 && (
                      <span className={`text-xs mt-0.5 ${breadMalouhType === opt.id ? 'text-orange-100' : 'text-orange-500'}`}>
                        +{opt.extra} {lang === 'en' ? 'SAR' : 'ر.س'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bread type – sandwiches only (صامولي & صاج) */}
          {category === 'sandwiches' && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Bread Type' : 'نوع الخبز'}</h3>
              <div className="flex flex-wrap gap-2">
                {BREAD_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setBreadType(opt.id)}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      breadType === opt.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    {lang === 'en' ? opt.label_en : opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Juice size selector */}
          {juiceSizes && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Size' : 'الحجم'}</h3>
              <div className="grid grid-cols-2 gap-3">
                {(['small', 'large']).map(size => (
                  <button
                    key={size}
                    onClick={() => setJuiceSize(size)}
                    className={`flex flex-col items-center px-4 py-3 rounded-xl border text-sm font-bold transition-all ${
                      juiceSize === size
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    <span>{size === 'small' ? (lang === 'en' ? 'Small' : 'صغير') : (lang === 'en' ? 'Large' : 'كبير')}</span>
                    <span className={`text-xs mt-1 ${juiceSize === size ? 'text-orange-100' : 'text-orange-500'}`}>
                      {juiceSizes[size].price} {lang === 'en' ? 'SAR' : 'ر.س'}
                    </span>
                    <span className={`text-xs ${juiceSize === size ? 'text-orange-100' : 'text-gray-400'}`}>
                      {juiceSizes[size].calories} {lang === 'en' ? 'cal' : 'سعرة'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cold drink flavor selector */}
          {isColdDrink && (
            <div className="mb-5">
              <h3 className="font-bold text-gray-700 text-sm mb-2">{lang === 'en' ? 'Select Type' : 'اختر النوع'}</h3>
              <div className="grid grid-cols-2 gap-2">
                {COLD_DRINK_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setColdDrink(prev => prev === opt.id ? null : opt.id)}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition-all text-center ${
                      coldDrink === opt.id
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    {lang === 'en' ? opt.label_en : opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center justify-between mb-6 bg-gray-50 rounded-2xl px-4 py-3">
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-sm"
            >
              <Minus className="w-4 h-4 text-gray-600" />
            </button>
            <span className="font-extrabold text-lg text-gray-900">{quantity}</span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm"
            >
              <Plus className="w-4 h-4 text-white" />
            </button>
          </div>
          </div>{/* end scrollable */}

          {/* Confirm – always visible at bottom */}
          <div className="flex-shrink-0 px-5 pt-4 pb-6 bg-white border-t border-gray-100"
            style={{ paddingBottom: 'max(1.5rem, calc(env(safe-area-inset-bottom) + 80px))' }}>
            <Button
              onClick={handleConfirm}
              className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl text-base"
            >
              {lang === 'en' ? `Add to Cart — ${totalPrice.toFixed(2)} SAR` : `أضف للسلة — ${totalPrice.toFixed(2)} ر.س`}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}