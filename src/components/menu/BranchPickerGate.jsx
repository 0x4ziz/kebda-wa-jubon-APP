import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { MapPin, ChevronLeft, Truck, Clock } from 'lucide-react';
import { isBranchOpen, getBranchHoursText, getBranchStatusLabel } from '@/lib/branchHours';
import { useLanguage } from '@/lib/languageContext';

export default function BranchPickerGate({ onBranchSelected }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    const saved = sessionStorage.getItem('selectedMenuBranch');
    if (saved) {
      onBranchSelected(JSON.parse(saved));
      return;
    }
    base44.entities.Branch.list().then(list => {
      setBranches(list.filter(b => b.is_active !== false));
      setLoading(false);
    });
  }, []);

  const handleConfirm = () => {
    if (!selected) return;
    sessionStorage.setItem('selectedMenuBranch', JSON.stringify(selected));
    onBranchSelected(selected);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" style={{ borderWidth: 3 }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col px-5 pt-12 pb-24" style={{ direction: t.dir }}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-8 h-8 text-orange-500" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">{t.pickupBranch}</h1>
        <p className="text-gray-400 text-sm">{t.pickupDesc}</p>
      </div>

      {/* Branches */}
      <div className="space-y-3 mb-6">
        {branches.map(branch => {
          const status = getBranchStatusLabel(branch.name_ar);
          const hours = getBranchHoursText(branch.name_ar);
          const isOpen = status.open;

          return (
            <motion.button
              key={branch.id}
              whileTap={isOpen ? { scale: 0.98 } : {}}
              onClick={() => isOpen && setSelected(branch)}
              disabled={!isOpen}
              className={`w-full text-right rounded-2xl border-2 p-4 transition-all ${
                !isOpen
                  ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                  : selected?.id === branch.id
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  !isOpen ? 'border-gray-200' : selected?.id === branch.id ? 'border-orange-500' : 'border-gray-300'
                }`}>
                  {selected?.id === branch.id && isOpen && (
                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                  )}
                </div>
                <div className="flex-1 mr-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}>
                      {isOpen ? t.openNow : t.closedNow}
                    </span>
                    <p className={`font-bold text-base ${selected?.id === branch.id && isOpen ? 'text-orange-700' : 'text-gray-900'}`}>
                      {branch.name_ar}
                    </p>
                  </div>
                  {branch.address_ar && (
                    <p className="text-xs text-gray-400 mt-1 text-right">{branch.address_ar}</p>
                  )}
                  {hours && (
                    <div className="mt-1.5 text-right">
                      <p className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                        <span>أيام عادية: {hours.regular}</span>
                        <Clock className="w-3 h-3 text-gray-400" />
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 justify-end mt-0.5">
                        <span>الجمعة: {hours.friday}</span>
                        <Clock className="w-3 h-3 text-gray-400" />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Delivery - locked */}
      <div className="rounded-2xl border-2 border-gray-100 bg-gray-50 p-4 mb-8 opacity-50">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">{t.comingSoon}</span>
          <div className="flex items-center gap-2">
            <div>
              <p className="font-bold text-gray-500 text-base">{t.deliveryComingSoon}</p>
              <p className="text-xs text-gray-400 mt-0.5">{t.deliveryNotAvailable}</p>
            </div>
            <div className="w-10 h-10 bg-gray-200 rounded-xl flex items-center justify-center">
              <Truck className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Button */}
      <button
        onClick={handleConfirm}
        disabled={!selected}
        className={`w-full h-14 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2 ${
          selected
            ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-200'
            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
        }`}
      >
        {t.browseMenu}
        <ChevronLeft className="w-5 h-5" />
      </button>
    </div>
  );
}