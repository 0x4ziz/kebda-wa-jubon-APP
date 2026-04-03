import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Star, Flame, Search, Truck, Leaf } from 'lucide-react';
import SplashScreen from '../components/SplashScreen';
import MenuItemCard from '../components/menu/MenuItemCard';
import { toast } from 'sonner';
import { useLanguage } from '@/lib/languageContext';

const LOGO_URL = "https://media.base44.com/images/public/69a200f7a92587b0d951c2b0/c779ea5bd_logo_.png";

const quickCategoryIds = [
  { id: 'plates', emoji: '🥘' },
  { id: 'sandwiches', emoji: '🥪' },
  { id: 'sarukh_saj', emoji: '🌯' },
  { id: 'fresh_juices', emoji: '🧃' },
  { id: 'hot_drinks', emoji: '☕' },
  { id: 'cold_drinks', emoji: '🥤' },
];

export default function Home() {
  const { t } = useLanguage();
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('splashShown');
  });

  const { data: menuItems = [] } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list('-created_date', 100),
  });

  const featuredItems = menuItems.filter(i => i.is_featured);
  const popularItems = menuItems.filter(i => i.category === 'plates' || i.category === 'sandwiches').slice(0, 6);

  const addToCart = (cartItem) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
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
    toast.success('تمت الإضافة إلى السلة');
  };

  const handleSplashFinish = () => {
    sessionStorage.setItem('splashShown', 'true');
    setShowSplash(false);
    document.body.classList.add('app-ready');
    window.dispatchEvent(new Event('splashDone'));
  };

  // If splash already shown, mark body ready immediately
  useEffect(() => {
    if (!showSplash) {
      document.body.classList.add('app-ready');
    }
  }, []);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const quickCategories = quickCategoryIds.map(c => ({ ...c, label: t[c.id] || c.id }));

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      </AnimatePresence>

      <div className="min-h-screen bg-gradient-to-b from-orange-50/50 to-white pb-24" dir={t.dir}>
        {/* Header */}
        <div className="relative overflow-hidden px-5 pt-3 pb-4 rounded-b-[1.5rem]" style={{ background: '#f5eb32' }}>
          <div className="relative flex flex-col items-center">
            <motion.img
              src={LOGO_URL}
              alt="كبدة و جبن"
              className="w-40 h-40 object-contain"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            />
          </div>

          {/* Search bar */}
          <Link to={createPageUrl('Menu')} className="block mt-2">
            <div className="flex items-center gap-3 bg-white/30 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/50">
              <Search className="w-4 h-4 text-white/90" />
              <span className="text-white/80 text-sm">{t.searchFavorite}</span>
            </div>
          </Link>
        </div>

        {/* Delivery Coming Soon Banner */}
        <div className="px-5 mt-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 bg-gradient-to-l from-orange-500 to-orange-400 rounded-2xl px-4 py-3 shadow-md"
          >
            <div className="bg-white/20 rounded-full p-2 flex-shrink-0">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-sm">{t.deliveryComingSoonBanner}</p>
              <p className="text-white/80 text-xs">{t.deliveryComingSoonDesc}</p>
            </div>
            <span className="text-white/60 text-xs bg-white/20 rounded-full px-2 py-0.5 flex-shrink-0">{t.comingSoon}</span>
          </motion.div>
        </div>

        {/* Olive Oil Banner */}
        <div className="px-5 mt-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 border border-emerald-200 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 rounded-full p-3 flex-shrink-0">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-emerald-900 font-bold text-sm">زيت الزيتون الطبيعي 100%</p>
                <p className="text-emerald-700 text-xs mt-0.5">جميع الزيوت المستخدمة من أفضل أنواع زيت الزيتون الطبيعي</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Categories */}
        <div className="px-5 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900 text-lg">{t.categories}</h2>
            <Link to={createPageUrl('Menu')} className="text-orange-500 text-xs font-medium flex items-center gap-0.5">
              {t.viewAll} <ChevronLeft className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {quickCategories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={createPageUrl(`Menu?category=${cat.id}`)}
                  className="flex flex-col items-center gap-1.5 bg-white rounded-2xl p-3 shadow-sm border border-gray-50 hover:shadow-md hover:border-orange-100 transition-all"
                >
                  <span className="text-3xl">{cat.emoji}</span>
                  <span className="text-xs font-semibold text-gray-700">{cat.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Featured / Offers */}
        {featuredItems.length > 0 && (
          <div className="px-5 mt-8">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-orange-500" />
                <h2 className="font-bold text-gray-900 text-lg">{t.offers}</h2>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {featuredItems.map((item) => (
                <div key={item.id} className="min-w-[160px] max-w-[160px]">
                  <MenuItemCard item={item} onAddToCart={addToCart} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Popular items */}
        <div className="px-5 mt-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              <h2 className="font-bold text-gray-900 text-lg">{t.mostOrdered}</h2>
            </div>
            <Link to={createPageUrl('Menu')} className="text-orange-500 text-xs font-medium flex items-center gap-0.5">
              {t.viewAll} <ChevronLeft className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {popularItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <MenuItemCard item={item} onAddToCart={addToCart} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Banner */}
        <div className="px-5 mt-4">
          <div className="bg-gradient-to-l from-orange-500 to-orange-600 rounded-2xl p-5 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-10 -translate-y-10" />
            <h3 className="font-bold text-lg relative z-10">{t.pricesIncludeVat}</h3>
            <p className="text-white/80 text-sm mt-1 relative z-10">{t.oliveoil}</p>
          </div>
        </div>
      </div>
    </>
  );
}