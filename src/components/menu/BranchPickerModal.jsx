import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { MapPin, X, Clock } from 'lucide-react';
import { isBranchOpen, getBranchHoursText, getBranchStatusLabel } from '@/lib/branchHours';
import { useLanguage } from '@/lib/languageContext';

export default function BranchPickerModal({ open, onClose, onSelect }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    base44.entities.Branch.list().then(list => {
      setBranches(list.filter(b => b.is_active !== false));
      setLoading(false);
    });
  }, [open]);

  const handleConfirm = () => {
    if (!selected) return;
    sessionStorage.setItem('selectedMenuBranch', JSON.stringify(selected));
    onSelect(selected);
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg bg-white rounded-t-3xl flex flex-col"
          style={{ maxHeight: 'calc(100dvh - env(safe-area-inset-top, 20px) - 20px)', height: 'auto' }}
        >
          <div className="px-5 pt-4 pb-2 flex-shrink-0">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-1">
              <button onClick={onClose} className="p-1.5 rounded-full bg-gray-100">
                <X className="w-4 h-4 text-gray-500" />
              </button>
              <h2 className="font-extrabold text-lg text-gray-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-500" />
                {t.pickupBranch || 'اختر فرع الاستلام'}
              </h2>
            </div>
            <p className="text-gray-400 text-xs text-right mb-2">{t.pickupDesc || 'اختر الفرع الأقرب لك'}</p>
          </div>

          <div className="overflow-y-auto flex-1 min-h-0 px-5 pb-4">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-7 h-7 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" style={{ borderWidth: 3 }} />
              </div>
            ) : (
              <div className="space-y-2.5">
                {branches.map(branch => {
                  const status = getBranchStatusLabel(branch.name_ar);
                  const hours = getBranchHoursText(branch.name_ar);
                  const isOpen = status.open;

                  return (
                    <button
                      key={branch.id}
                      onClick={() => isOpen && setSelected(branch)}
                      disabled={!isOpen}
                      className={`w-full text-right rounded-2xl border-2 p-3.5 transition-all ${
                        !isOpen
                          ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                          : selected?.id === branch.id
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          !isOpen ? 'border-gray-200' : selected?.id === branch.id ? 'border-orange-500' : 'border-gray-300'
                        }`}>
                          {selected?.id === branch.id && isOpen && <div className="w-3 h-3 rounded-full bg-orange-500" />}
                        </div>
                        <div className="flex-1 mr-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                              {isOpen ? (t.openNow || 'مفتوح') : (t.closedNow || 'مغلق')}
                            </span>
                            <p className={`font-bold text-sm ${selected?.id === branch.id && isOpen ? 'text-orange-700' : 'text-gray-900'}`}>
                              {branch.name_ar}
                            </p>
                          </div>
                          {hours && (
                            <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-1 justify-end">
                              <Clock className="w-3 h-3" /> {hours.regular}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex-shrink-0 px-5 pt-2 pb-6 bg-white border-t border-gray-100" style={{ paddingBottom: 'max(1.5rem, calc(env(safe-area-inset-bottom) + 12px))' }}>
            <button
              onClick={handleConfirm}
              disabled={!selected}
              className={`w-full h-12 rounded-2xl font-bold text-base transition-all ${
                selected ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
              {t.confirm || 'تأكيد'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}