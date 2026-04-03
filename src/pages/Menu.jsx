import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PullToRefresh from '../components/PullToRefresh';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Flame } from 'lucide-react';
import { Input } from '@/components/ui/input';
import CategoryPills from '../components/menu/CategoryPills';
import MenuItemCard from '../components/menu/MenuItemCard';
import MatbaqMaasubModal from '../components/menu/MatbaqMaasubModal';
import { toast } from 'sonner';
import { isBranchOpen } from '@/lib/branchHours';
import { useLanguage } from '@/lib/languageContext';

export default function Menu() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get('category') || 'all';
  const { lang, t } = useLanguage();

  // Branch is always selected at this point (handled by Layout)
  const [branchSelected] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [matbaqModal, setMatbaqModal] = useState(null); // 'maasub' | 'matbaq' | null
  const queryClient = useQueryClient();

  // Get selected branch
  const getSelectedBranch = () => {
    const saved = sessionStorage.getItem('selectedMenuBranch');
    return saved ? JSON.parse(saved) : null;
  };

  const openMatbaqMaasub = (type) => {
    const branch = getSelectedBranch();
    if (!branch || !branch.name_ar.includes('الغدير')) {
      toast.error('هذا الصنف متاح فقط في فرع الغدير', {
        description: 'لتغيير الفرع، توجه إلى حسابي و قم بتحديد فرع الاستلام',
        duration: 5000,
      });
      return;
    }
    setMatbaqModal(type);
  };

  const openMatbaqMaasubWithLang = (type) => {
    const branch = getSelectedBranch();
    if (!branch || !branch.name_ar.includes('الغدير')) {
      toast.error('هذا الصنف متاح فقط في فرع الغدير', {
        description: 'لتغيير الفرع، توجه إلى حسابي و قم بتحديد فرع الاستلام',
        duration: 5000,
      });
      return;
    }
    setMatbaqModal(type);
  };

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list('-created_date', 200),
  });

  const handleRefresh = () => queryClient.refetchQueries({ queryKey: ['menuItems'] });

  // Global sort order for all items
  const GLOBAL_ITEM_ORDER = [
    'كبدة عجل بلدي', 'كبدة غنم', 'كبدة حاشي بلدي', 'لحم مفروم',
    'كبدة دجاج', 'بيض مسلوق', 'بيض مقلي', 'بيض مقلي عيون',
    'دجاج', 'دجاج مشوي', 'دجاج مقلي',
    'مقلقل لحم طازج', 'مقلقل دجاج طازج',
    'فلافل',
  ];

  // Remove duplicates and filter
  const uniqueItems = menuItems.reduce((acc, item) => {
    if (!item.is_available && item.is_available !== undefined) return acc;
    const exists = acc.find(i => i.name_ar === item.name_ar && i.category === item.category);
    if (!exists) acc.push(item);
    return acc;
  }, []);

  // Separate matbaq_maasub items
  // مطبق = فقط الأصناف التي تبدأ بـ"مطبق"
  // معصوب = كل الباقي (معصوب + عريكة ملكي + عريكة عرايسي + إلخ)
  const sortMatbaqMaasub = (arr) => {
    return [...arr].sort((a, b) => {
      const isKhubzA = a.name_ar.includes('خبز ملوح') || a.name_ar.includes('بيض');
      const isKhubzB = b.name_ar.includes('خبز ملوح') || b.name_ar.includes('بيض');
      if (isKhubzA && !isKhubzB) return 1;
      if (!isKhubzA && isKhubzB) return -1;
      return 0;
    });
  };
  const maasubItems = sortMatbaqMaasub(uniqueItems.filter(i => i.category === 'matbaq_maasub' && !i.name_ar.startsWith('مطبق')));
  const matbaqItems = sortMatbaqMaasub(uniqueItems.filter(i => i.category === 'matbaq_maasub' && i.name_ar.startsWith('مطبق')));

  const filteredItems = uniqueItems.filter(item => {
    if (item.category === 'matbaq_maasub') return false; // handled separately
    const categoryMatch = selectedCategory === 'all' || item.category === selectedCategory;
    const searchMatch = !searchQuery || 
      item.name_ar?.includes(searchQuery) || 
      item.name_en?.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  }).sort((a, b) => {
    const CATEGORY_ORDER = ['sandwiches', 'sarukh_saj', 'plates', 'matbaq_maasub', 'bread', 'hot_drinks', 'cold_drinks', 'fresh_juices'];
    const catA = CATEGORY_ORDER.indexOf(a.category);
    const catB = CATEGORY_ORDER.indexOf(b.category);
    if (catA !== catB) return catA - catB;

    // Apply global order for all categories
    const idxA = GLOBAL_ITEM_ORDER.indexOf(a.name_ar);
    const idxB = GLOBAL_ITEM_ORDER.indexOf(b.name_ar);
    if (idxA !== -1 || idxB !== -1) {
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    }
    return 0;
  });

  const addToCart = (cartItem) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    // Items with additions are always added as new entries (not merged)
    const hasAdditions = cartItem.additions && cartItem.additions.length > 0;
    const existing = !hasAdditions && cart.find(
      c => c.item_id === cartItem.item_id && (!c.additions || c.additions.length === 0)
    );
    if (existing) {
      existing.quantity += cartItem.quantity || 1;
    } else {
      cart.push({
        item_id: cartItem.item_id,
        name_ar: cartItem.name_ar,
        name_en: cartItem.name_en,
        price: cartItem.price,
        image_url: cartItem.image_url,
        quantity: cartItem.quantity || 1,
        category: cartItem.category,
        additions: cartItem.additions || [],
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success(lang === 'en' ? 'Added to cart' : 'تمت الإضافة إلى السلة');
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
    <div className="min-h-screen bg-gray-50/50 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-30 glass-effect px-5 pt-5 pb-3 border-b border-gray-100">
        <h1 className="font-extrabold text-xl text-gray-900 mb-3">{t.menu}</h1>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className={`absolute ${lang === 'en' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.search}
            className={`${lang === 'en' ? 'pl-10' : 'pr-10'} rounded-xl border-gray-200 bg-white ${lang === 'en' ? 'text-left' : 'text-right'}`}
            style={{ direction: lang === 'en' ? 'ltr' : 'rtl', color: '#111' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute left-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>

        {/* Categories */}
        <CategoryPills selected={selectedCategory} onSelect={setSelectedCategory} />
      </div>

      {/* Matbaq & Maasub notice (only for matbaq_maasub category) */}
      {selectedCategory === 'matbaq_maasub' && !searchQuery && (
        <div className="px-5 mt-4">
          <div className="mb-3 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 flex items-center gap-2">
            <span className="text-blue-500 text-lg">🏪</span>
            <p className="text-blue-700 text-sm font-medium">{t.onlyGhadir}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => openMatbaqMaasubWithLang('maasub')}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-50 hover:shadow-md transition-shadow duration-300 text-right">
              <div className="h-36 overflow-hidden">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a200f7a92587b0d951c2b0/fd558a052_.png" alt="معصوب" className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <h3 className="font-bold text-gray-900 text-sm">{lang === 'en' ? 'Maasub' : 'معصوب'}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{lang === 'en' ? 'Tap to view types' : 'اضغط لعرض الأنواع'}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-orange-600 font-extrabold text-base">
                    {lang === 'en' ? 'From 8' : 'من 8'} <span className="text-[10px] font-medium text-gray-400">{lang === 'en' ? 'SAR' : 'ر.س'}</span>
                  </span>
                  <div className="w-8 h-8 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                    <span className="text-lg leading-none">›</span>
                  </div>
                </div>
              </div>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => openMatbaqMaasubWithLang('matbaq')}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-50 hover:shadow-md transition-shadow duration-300 text-right">
              <div className="h-36 overflow-hidden">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a200f7a92587b0d951c2b0/b12dd95a6_.png" alt="مطبق" className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <h3 className="font-bold text-gray-900 text-sm">{lang === 'en' ? 'Matbaq' : 'مطبق'}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{lang === 'en' ? 'Tap to view types' : 'اضغط لعرض الأنواع'}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-orange-600 font-extrabold text-base">
                    {lang === 'en' ? 'From 7' : 'من 7'} <span className="text-[10px] font-medium text-gray-400">{lang === 'en' ? 'SAR' : 'ر.س'}</span>
                  </span>
                  <div className="w-8 h-8 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                    <span className="text-lg leading-none">›</span>
                  </div>
                </div>
              </div>
            </motion.button>
          </div>
        </div>
      )}

      {/* Items Grid */}
      <div className="px-5 mt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-56 animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 && selectedCategory !== 'matbaq_maasub' ? (
          selectedCategory !== 'all' && (
            <div className="text-center py-16">
              <span className="text-5xl">🍽️</span>
              <p className="text-gray-400 mt-3 font-medium">لا توجد أصناف</p>
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {filteredItems.filter(i => !['hot_drinks','cold_drinks','fresh_juices'].includes(i.category)).map((item) => (
                <MenuItemCard key={item.id} item={item} onAddToCart={addToCart} allItems={filteredItems} />
              ))}
            </div>

            {selectedCategory === 'all' && !searchQuery && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => openMatbaqMaasubWithLang('maasub')}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-50 hover:shadow-md transition-shadow duration-300 text-right">
                  <div className="h-36 overflow-hidden">
                    <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a200f7a92587b0d951c2b0/fd558a052_.png" alt="معصوب" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-gray-900 text-sm">{lang === 'en' ? 'Maasub' : 'معصوب'}</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">{lang === 'en' ? 'Tap to view types' : 'اضغط لعرض الأنواع'}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-orange-600 font-extrabold text-base">{lang === 'en' ? 'From 8' : 'من 8'} <span className="text-[10px] font-medium text-gray-400">{lang === 'en' ? 'SAR' : 'ر.س'}</span></span>
                      <div className="w-8 h-8 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-200"><span className="text-lg leading-none">›</span></div>
                    </div>
                  </div>
                </motion.button>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => openMatbaqMaasubWithLang('matbaq')}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-50 hover:shadow-md transition-shadow duration-300 text-right">
                  <div className="h-36 overflow-hidden">
                    <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a200f7a92587b0d951c2b0/b12dd95a6_.png" alt="مطبق" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-gray-900 text-sm">{lang === 'en' ? 'Matbaq' : 'مطبق'}</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">{lang === 'en' ? 'Tap to view types' : 'اضغط لعرض الأنواع'}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-orange-600 font-extrabold text-base">{lang === 'en' ? 'From 7' : 'من 7'} <span className="text-[10px] font-medium text-gray-400">{lang === 'en' ? 'SAR' : 'ر.س'}</span></span>
                      <div className="w-8 h-8 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-200"><span className="text-lg leading-none">›</span></div>
                    </div>
                  </div>
                </motion.button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-3">
              {filteredItems.filter(i => ['hot_drinks','cold_drinks','fresh_juices'].includes(i.category)).map((item) => (
                <MenuItemCard key={item.id} item={item} onAddToCart={addToCart} allItems={filteredItems} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Matbaq / Maasub Modal */}
      {matbaqModal && (
        <MatbaqMaasubModal
          type={matbaqModal}
          items={matbaqModal === 'maasub' ? maasubItems : matbaqItems}
          onClose={() => setMatbaqModal(null)}
          onAddToCart={(cartItem) => { addToCart(cartItem); }}
        />
      )}
    </div>
    </PullToRefresh>
  );
}