import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock } from 'lucide-react';

export default function Branches() {
  const { data: branches = [], isLoading } = useQuery({
    queryKey: ['branches'],
    queryFn: () => base44.entities.Branch.list(),
  });

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="sticky top-0 z-30 glass-effect px-5 pt-5 pb-3 border-b border-gray-100">
        <h1 className="font-extrabold text-xl text-gray-900">الفروع</h1>
        <p className="text-gray-400 text-sm mt-0.5">اختر أقرب فرع إليك</p>
      </div>

      <div className="px-5 mt-4 space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-32 animate-pulse" />
          ))
        ) : branches.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-8 h-8 text-orange-300" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">لا توجد فروع حالياً</h3>
            <p className="text-gray-400 text-sm">سيتم إضافة الفروع قريباً</p>
          </div>
        ) : (
          branches.map((branch, i) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-orange-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{branch.name_ar}</h3>
                  {branch.name_en && (
                    <p className="text-xs text-gray-400" style={{ direction: 'ltr', textAlign: 'right' }}>
                      {branch.name_en}
                    </p>
                  )}
                  {branch.address_ar && (
                    <p className="text-sm text-gray-500 mt-1">{branch.address_ar}</p>
                  )}
                  
                  <div className="flex items-center gap-4 mt-3">
                    {branch.phone && (
                      <a href={`tel:${branch.phone}`} className="flex items-center gap-1 text-orange-500 text-xs font-medium">
                        <Phone className="w-3 h-3" />
                        <span style={{ direction: 'ltr' }}>{branch.phone}</span>
                      </a>
                    )}
                    {branch.working_hours && (
                      <div className="flex items-center gap-1 text-gray-400 text-xs">
                        <Clock className="w-3 h-3" />
                        <span>{branch.working_hours}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}