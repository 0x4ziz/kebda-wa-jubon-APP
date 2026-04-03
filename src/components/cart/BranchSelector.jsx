import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MapPin, ChevronDown, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { findNearestBranch } from '../locationUtils';
import { useLanguage } from '@/lib/languageContext';

export default function BranchSelector({ selectedBranch, onBranchSelect }) {
  const { lang } = useLanguage();
  const [branches, setBranches] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    base44.entities.Branch.list().then((list) => {
      const active = list.filter(b => b.is_active !== false);
      setBranches(active);

      if (!selectedBranch) {
        // First priority: use the branch the user selected at app start
        const savedBranch = sessionStorage.getItem('selectedMenuBranch');
        if (savedBranch) {
          const parsed = JSON.parse(savedBranch);
          // Find the matching branch from the live list to get full data
          const match = active.find(b => b.id === parsed.id);
          if (match) { onBranchSelect(match); return; }
        }
        // Fallback: nearest branch by location
        const locationStr = sessionStorage.getItem('userLocation');
        if (locationStr) {
          const { lat, lon } = JSON.parse(locationStr);
          const nearest = findNearestBranch(active, lat, lon);
          if (nearest) onBranchSelect(nearest);
        } else if (active.length > 0) {
          onBranchSelect(active[0]);
        }
      }
    });
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <MapPin className="w-4 h-4 text-orange-500" />
        <span className="text-sm font-bold text-gray-700">{lang === 'en' ? 'Pickup from Branch' : 'استلام الطلب من فرع'}</span>
      </div>

      {/* Selector button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 pb-3 gap-2"
      >
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
        <div className="text-right flex-1">
          {selectedBranch ? (
            <span className="font-semibold text-gray-900 text-sm">{lang === 'en' && selectedBranch.name_en ? selectedBranch.name_en : selectedBranch.name_ar}</span>
          ) : (
            <span className="text-gray-400 text-sm">{lang === 'en' ? 'Select Branch' : 'اختر الفرع'}</span>
          )}
        </div>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
              {branches.map((branch) => (
                <button
                  key={branch.id}
                  onClick={() => {
                    onBranchSelect(branch);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-right flex flex-col gap-0.5 transition-colors ${
                    selectedBranch?.id === branch.id
                      ? 'bg-orange-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Phone className="w-3 h-3" />
                      <span className="text-xs" dir="ltr">{branch.phone}</span>
                    </div>
                    <span className={`font-semibold text-sm ${
                      selectedBranch?.id === branch.id ? 'text-orange-600' : 'text-gray-800'
                    }`}>
                      {lang === 'en' && branch.name_en ? branch.name_en : branch.name_ar}
                    </span>
                  </div>
                  {(lang === 'en' ? branch.address_en : branch.address_ar) && (
                    <span className="text-xs text-gray-400">{lang === 'en' ? branch.address_en : branch.address_ar}</span>
                  )}
                  {selectedBranch?.id === branch.id && (
                    <span className="text-xs text-orange-500 font-medium">✓ {lang === 'en' ? 'Selected' : 'محدد'}</span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}