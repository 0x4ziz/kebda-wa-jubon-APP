import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Search, ShoppingCart, User, Package, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/languageContext';

const navConfig = [
  { icon: Home, key: 'home', page: 'Home' },
  { icon: Search, key: 'menu', page: 'Menu' },
  { icon: ShoppingCart, key: 'cart', page: 'Cart' },
  { icon: Package, key: 'orders', page: 'Orders' },
  { icon: Star, key: 'reviews', page: 'Reviews' },
  { icon: User, key: 'profile', page: 'Profile' },
];

export default function BottomNav({ currentPage, cartCount = 0 }) {
  const { t } = useLanguage();
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 safe-area-bottom">
      <nav className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navConfig.map(({ icon: Icon, key: navKey, page }) => {
          const label = t[navKey] || navKey;
          const isActive = currentPage === page;
          return (
            <Link
              key={page}
              to={createPageUrl(page)}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1"
            >
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute -top-0 w-8 h-1 rounded-full bg-orange-500"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isActive ? 'text-orange-500' : 'text-gray-400'
                  }`}
                />
                {page === 'Cart' && cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-orange-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium transition-colors duration-200 ${
                isActive ? 'text-orange-500' : 'text-gray-400'
              }`}>
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}